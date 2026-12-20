<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\ReservationConfirmation;
use App\Models\Reservation;
use App\Models\Schedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $sort = in_array($request->input('sort'), ['created_at', 'passenger_name', 'reservation_date', 'status']) ? $request->input('sort') : 'created_at';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';

        $trashedReservations = [];
        if ($request->user()->role?->value === 'admin') {
            $trashedReservations = Reservation::onlyTrashed()
                ->with(['schedule:schedule_id,route_id,bus_id', 'schedule.route:route_id,route_name', 'schedule.bus:bus_id,bus_number'])
                ->latest('deleted_at')
                ->get(['reservation_id', 'schedule_id', 'passenger_name', 'seat_number', 'reservation_date', 'status', 'deleted_at'])
                ->toArray();
        }

        $reservations = Reservation::query()
            ->with(['user:id,name,email', 'schedule:schedule_id,route_id,bus_id,departure_date,departure_time', 'schedule.route:route_id,route_name', 'schedule.bus:bus_id,bus_number'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('passenger_name', 'like', "%{$search}%")
                        ->orWhere('contact_information', 'like', "%{$search}%")
                        ->orWhere('status', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->withQueryString();

        $filters = [
            'search' => $search,
            'sort' => $sort,
            'direction' => $direction
        ];

        return Inertia::render('admin/reservation', compact('reservations', 'trashedReservations', 'filters'));
    }

    public function create(): Response
    {
        return Inertia::render('admin/new-reservation', [
            'schedules' => Schedule::query()
                ->with([
                    'bus:bus_id,bus_number,seating_capacity',
                    'route:route_id,route_name,duration',
                ])
                ->where('departure_date', '>=', today())
                ->orderBy('departure_date')
                ->orderBy('departure_time')
                ->get([
                    'schedule_id',
                    'departure_date',
                    'departure_time',
                    'bus_id',
                    'route_id',
                    'available_seats',
                    'fare',
                ])
                ->map(function ($schedule) {
                    $departure = \Carbon\Carbon::parse($schedule->departure_date . ' ' . $schedule->departure_time);
                    $arrival   = $departure->copy()->addHours($schedule->route->duration ?? 0);

                    return [
                        'schedule_id'    => $schedule->schedule_id,
                        'departure_date' => $schedule->departure_date,
                        'departure_time' => substr($schedule->departure_time, 0, 5),
                        'arrival_time'   => $arrival->format('H:i'),
                        'duration'       => $schedule->route->duration ?? 0,
                        'fare'           => $schedule->fare,
                        'available_seats'=> $schedule->available_seats,
                        'bus' => $schedule->bus
                            ? [
                                'bus_number'      => $schedule->bus->bus_number,
                                'seating_capacity'=> $schedule->bus->seating_capacity,
                            ]
                            : null,
                        'route' => $schedule->route
                            ? ['route_name' => $schedule->route->route_name]
                            : null,
                    ];
                })
                ->values()
                ->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'schedule_id'       => ['required', 'integer', 'exists:schedules,schedule_id'],
            'passenger_name'    => ['required', 'string', 'max:255'],
            'contact_information'=> ['required', 'string', 'max:255'],
            'seat_number'       => ['required', 'integer', 'min:1'],
            'status'            => ['sometimes', 'string', 'in:pending,confirmed,cancelled'],
        ]);

        if (!in_array($validated['status'] ?? 'pending', ['pending', 'confirmed', 'cancelled'])) {
            $validated['status'] = 'pending';
        }

        $message = 'Reservation created as pending approval.';

        DB::transaction(function () use ($validated, &$message) {
            $schedule = Schedule::query()
                ->with('bus')
                ->lockForUpdate()
                ->whereKey((int) $validated['schedule_id'])
                ->firstOrFail();

            if ($validated['seat_number'] > $schedule->bus->seating_capacity) {
                throw ValidationException::withMessages([
                    'seat_number' => 'Choose a seat on this bus.',
                ]);
            }

            if ($schedule->available_seats < 1) {
                throw ValidationException::withMessages([
                    'seat_number' => 'No seats remain on this trip.',
                ]);
            }

            if (Reservation::query()
                ->where('schedule_id', $schedule->schedule_id)
                ->where('seat_number', $validated['seat_number'])
                ->whereIn('status', ['pending', 'confirmed'])
                ->exists()) {
                throw ValidationException::withMessages([
                    'seat_number' => 'That seat has already been reserved.',
                ]);
            }

            $reservation = Reservation::create([
                ...$validated,
                'reservation_date' => today(),
                'status'           => $validated['status'] ?? 'pending',
            ]);
            $schedule->decrement('available_seats');

            $status = $reservation->status instanceof \BackedEnum
                ? $reservation->status->value
                : (string) $reservation->status;

            if (strtolower($status) === 'confirmed') {
                $message = 'Reservation created and confirmed.';
            }
        });

        return back()->with('success', $message);
    }

    public function update(Request $request, Reservation $reservation): RedirectResponse
    {
        $validated = $request->validate([
            'passenger_name'    => ['required', 'string', 'max:255'],
            'contact_information'=> ['required', 'string', 'max:255'],
            'seat_number'       => ['required', 'integer', 'min:1'],
        ]);

        DB::transaction(function () use ($validated, $reservation) {
            $reservation = Reservation::query()
                ->with('schedule.bus')
                ->lockForUpdate()
                ->whereKey($reservation->getKey())
                ->firstOrFail();
            $schedule = $reservation->schedule;

            if ($validated['seat_number'] > $schedule->bus->seating_capacity) {
                throw ValidationException::withMessages([
                    'seat_number' => 'Choose a seat on this bus.',
                ]);
            }

            if (Reservation::query()
                ->where('schedule_id', $schedule->schedule_id)
                ->where('seat_number', $validated['seat_number'])
                ->where('reservation_id', '!=', $reservation->getKey())
                ->whereIn('status', ['pending', 'confirmed'])
                ->exists()) {
                throw ValidationException::withMessages([
                    'seat_number' => 'That seat has already been reserved.',
                ]);
            }

            $reservation->update($validated);
        });

        return back()->with('success', 'Reservation updated successfully.');
    }

    public function cancel(Reservation $reservation): RedirectResponse
    {
        if ($reservation->status === 'cancelled') {
            return back()->with('error', 'Reservation is already cancelled.');
        }

        DB::transaction(function () use ($reservation) {
            $reservation = Reservation::query()
                ->with('schedule')
                ->lockForUpdate()
                ->whereKey($reservation->getKey())
                ->firstOrFail();

            if ($reservation->status === 'cancelled') {
                throw ValidationException::withMessages([
                    'status' => 'Reservation is already cancelled.',
                ]);
            }

            $reservation->update(['status' => 'cancelled']);
            $reservation->schedule->increment('available_seats');
        });

        return back()->with('success', 'Reservation cancelled and seat released.');
    }

    public function destroy(Reservation $reservation): RedirectResponse
    {
        DB::transaction(function () use ($reservation) {
            $reservation = Reservation::query()
                ->with('schedule')
                ->lockForUpdate()
                ->whereKey($reservation->getKey())
                ->firstOrFail();

            if (in_array($reservation->status, ['pending', 'confirmed'])) {
                $reservation->schedule->increment('available_seats');
            }

            $reservation->delete();
        });

        return back()->with('success', 'Reservation moved to trash.');
    }

    public function restore(Request $request, int $reservation_id): RedirectResponse
    {
        $reservation = Reservation::withTrashed()->with('schedule')->findOrFail($reservation_id);

        if ($reservation->schedule->trashed()) {
            return back()->with('error', 'Cannot restore: the schedule has been deleted.');
        }

        if (in_array($reservation->status, ['pending', 'confirmed'])) {
            $conflict = Reservation::query()
                ->where('schedule_id', $reservation->schedule_id)
                ->where('seat_number', $reservation->seat_number)
                ->whereIn('status', ['pending', 'confirmed'])
                ->exists();

            if ($conflict) {
                return back()->with('error', 'Cannot restore: that seat is already taken by another active reservation.');
            }

            if ($reservation->schedule->available_seats < 1) {
                return back()->with('error', 'Cannot restore: no available seats on this schedule.');
            }

            $reservation->schedule->decrement('available_seats');
        }

        $reservation->restore();

        return back()->with('success', 'Reservation restored successfully.');
    }

    public function approve(Reservation $reservation): RedirectResponse
    {
        $reservation = DB::transaction(function () use ($reservation): Reservation {
            $reservation = Reservation::query()
                ->with('user')
                ->lockForUpdate()
                ->whereKey($reservation->getKey())
                ->firstOrFail();

            if ($reservation->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => 'Only pending reservations can be approved.',
                ]);
            }

            $reservation->update(['status' => 'confirmed']);

            return $reservation->load('schedule.bus', 'schedule.route');
        });

        if ($reservation->user) {
            Mail::to($reservation->user->email)->send(new ReservationConfirmation($reservation));
        }

        return back()->with(
            'success',
            $reservation->user
                ? 'Reservation approved and customer notified.'
                : 'Reservation approved.',
        );
    }

    public function seatMapData(Request $request, Schedule $schedule): \Illuminate\Http\JsonResponse
    {
        $schedule->load('bus');
        $occupiedSeats = Reservation::query()
            ->where('schedule_id', $schedule->schedule_id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->pluck('seat_number')
            ->toArray();

        return response()->json([
            'seating_capacity' => $schedule->bus->seating_capacity,
            'occupied_seats'   => $occupiedSeats,
        ]);
    }
}
