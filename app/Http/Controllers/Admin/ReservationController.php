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
    public function index(): Response
    {
        return Inertia::render('admin/reservation', [
            'reservations' => Reservation::query()
                ->with(['user:id,name,email', 'schedule:schedule_id,route_id,bus_id,departure_date,departure_time', 'schedule.route:route_id,route_name', 'schedule.bus:bus_id,bus_number'])
                ->latest('created_at')
                ->get(),
            'schedules' => Schedule::query()
                ->orderBy('departure_date')
                ->orderBy('departure_time')
                ->get(['schedule_id', 'departure_date', 'departure_time']),
        ]);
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
                    $arrival = $departure->copy()->addHours($schedule->route->duration ?? 0);

                    return [
                        'schedule_id' => $schedule->schedule_id,
                        'departure_date' => $schedule->departure_date,
                        'departure_time' => substr($schedule->departure_time, 0, 5),
                        'arrival_time' => $arrival->format('H:i'),
                        'duration' => $schedule->route->duration ?? 0,
                        'fare' => $schedule->fare,
                        'available_seats' => $schedule->available_seats,
                        'bus' => $schedule->bus
                            ? [
                                'bus_number' => $schedule->bus->bus_number,
                                'seating_capacity' => $schedule->bus->seating_capacity,
                            ]
                            : null,
                        'route' => $schedule->route
                            ? [
                                'route_name' => $schedule->route->route_name,
                            ]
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
            'schedule_id' => ['required', 'integer', 'exists:schedules,schedule_id'],
            'passenger_name' => ['required', 'string', 'max:255'],
            'contact_information' => ['required', 'string', 'max:255'],
            'seat_number' => ['required', 'integer', 'min:1'],
            'status' => ['sometimes', 'string', 'in:pending,confirmed,cancelled'],
        ]);

        // Admin-created reservations default to pending, only admins can set confirmed
        if (!in_array($validated['status'] ?? 'pending', ['pending', 'confirmed', 'cancelled'])) {
            $validated['status'] = 'pending';
        }

        DB::transaction(function () use ($validated) {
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
                ->exists()) {
                throw ValidationException::withMessages([
                    'seat_number' => 'That seat has already been reserved.',
                ]);
            }

            Reservation::create([
                ...$validated,
                'reservation_date' => today(),
                'status' => $validated['status'] ?? 'pending',
            ]);
            $schedule->decrement('available_seats');
        });

        return back()->with('success', 'Reservation created and marked pending approval.');
    }

    public function update(Request $request, Reservation $reservation): RedirectResponse
    {
        $validated = $request->validate([
            'passenger_name' => ['required', 'string', 'max:255'],
            'contact_information' => ['required', 'string', 'max:255'],
            'seat_number' => ['required', 'integer', 'min:1'],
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
                ->exists()) {
                throw ValidationException::withMessages([
                    'seat_number' => 'That seat has already been reserved.',
                ]);
            }

            $reservation->update($validated);
        });

        return back()->with('success', 'Reservation updated successfully.');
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
            'occupied_seats' => $occupiedSeats,
        ]);
    }
}
