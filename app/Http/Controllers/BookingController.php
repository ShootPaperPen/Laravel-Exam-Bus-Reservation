<?php

namespace App\Http\Controllers;

use App\Mail\ReservationConfirmation;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'from' => ['nullable', 'string', 'max:255'],
            'to' => ['nullable', 'string', 'max:255'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'trip' => ['nullable', 'integer', 'exists:schedules,schedule_id'],
        ]);

        $routes = BusRoute::query()
            ->orderBy('departure_location')
            ->orderBy('destination')
            ->get(['departure_location', 'destination']);

        $schedules = Schedule::query()
            ->with(['bus', 'route'])
            ->where('available_seats', '>', 0)
            ->where(function (Builder $query) {
                $query->whereDate('departure_date', '>', today())
                    ->orWhere(function (Builder $query) {
                        $query->whereDate('departure_date', today())
                            ->whereTime('departure_time', '>=', now()->format('H:i:s'));
                    });
            })
            ->when($filters['from'] ?? null, function (Builder $query, string $from) {
                $query->whereHas('route', fn (Builder $route) => $route->where('departure_location', $from));
            })
            ->when($filters['to'] ?? null, function (Builder $query, string $to) {
                $query->whereHas('route', fn (Builder $route) => $route->where('destination', $to));
            })
            ->when($filters['date'] ?? null, fn (Builder $query, string $date) => $query->whereDate('departure_date', $date))
            ->orderBy('departure_date')
            ->orderBy('departure_time')
            ->get()
            ->map(fn (Schedule $schedule) => [
                'schedule_id' => $schedule->schedule_id,
                'bus_number' => $schedule->bus->bus_number,
                'driver_name' => $schedule->bus->driver_name,
                'from' => $schedule->route->departure_location,
                'to' => $schedule->route->destination,
                'departure_date' => $schedule->departure_date,
                'departure_time' => substr($schedule->departure_time, 0, 5),
                'arrival_time' => Carbon::parse($schedule->departure_date)
                    ->setTimeFromTimeString($schedule->departure_time)
                    ->addHours($schedule->route->duration)
                    ->format('H:i'),
                'duration' => $schedule->route->duration,
                'fare' => $schedule->fare,
                'available_seats' => $schedule->available_seats,
            ]);

        // If a specific trip is selected, include its seat map data
        $selectedTrip = null;
        if ($filters['trip'] ?? null) {
            $schedule = Schedule::query()
                ->with(['bus', 'route'])
                ->whereKey((int) $filters['trip'])
                ->first();

            if ($schedule) {
                $occupiedSeats = Reservation::query()
                    ->where('schedule_id', $schedule->schedule_id)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->pluck('seat_number');

                $selectedTrip = [
                    'schedule_id' => $schedule->schedule_id,
                    'bus_number' => $schedule->bus->bus_number,
                    'driver_name' => $schedule->bus->driver_name,
                    'from' => $schedule->route->departure_location,
                    'to' => $schedule->route->destination,
                    'departure_date' => $schedule->departure_date,
                    'departure_time' => substr($schedule->departure_time, 0, 5),
                    'arrival_time' => Carbon::parse($schedule->departure_date)
                        ->setTimeFromTimeString($schedule->departure_time)
                        ->addHours($schedule->route->duration)
                        ->format('H:i'),
                    'duration' => $schedule->route->duration,
                    'fare' => $schedule->fare,
                    'available_seats' => $schedule->available_seats,
                    'seating_capacity' => $schedule->bus->seating_capacity,
                    'occupied_seats' => $occupiedSeats,
                ];
            }
        }

        return Inertia::render('booking/search', [
            'trips' => $schedules,
            'departures' => $routes->pluck('departure_location')->unique()->values(),
            'destinations' => $routes->pluck('destination')->unique()->values(),
            'filters' => [
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
                'date' => $filters['date'] ?? '',
                'trip' => $filters['trip'] ?? null,
            ],
            'selectedTrip' => $selectedTrip,
        ]);
    }

    public function seatMapData(Request $request, int $schedule): JsonResponse
    {
        $scheduleModel = Schedule::query()
            ->with(['bus', 'route'])
            ->whereKey($schedule)
            ->firstOrFail();

        abort_if(
            $scheduleModel->departure_date < today()->toDateString()
                || ($scheduleModel->departure_date === today()->toDateString()
                    && $scheduleModel->departure_time < now()->format('H:i:s')),
            404
        );

        $occupiedSeats = Reservation::query()
            ->where('schedule_id', $scheduleModel->schedule_id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->pluck('seat_number');

        return response()->json([
            'occupied_seats' => $occupiedSeats,
            'seating_capacity' => $scheduleModel->bus->seating_capacity,
            'available_seats' => $scheduleModel->available_seats,
            'fare' => $scheduleModel->fare,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'schedule_id' => ['required', 'integer', 'exists:schedules,schedule_id'],
            'seat_number' => ['required', 'integer', 'min:1'],
            'passenger_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
        ]);

        $user = $request->user();
        abort_unless($user instanceof \App\Models\User, 403);

        $reservation = DB::transaction(function () use ($validated, $user): Reservation {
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

            if (
                $schedule->departure_date < today()->toDateString()
                || ($schedule->departure_date === today()->toDateString()
                    && $schedule->departure_time < now()->format('H:i:s'))
            ) {
                throw ValidationException::withMessages([
                    'schedule_id' => 'This trip has already departed.',
                ]);
            }

            $seatIsTaken = Reservation::query()
                ->where('schedule_id', $schedule->schedule_id)
                ->where('seat_number', $validated['seat_number'])
                ->exists();

            if ($seatIsTaken) {
                throw ValidationException::withMessages([
                    'seat_number' => 'That seat has already been reserved. Please choose another.',
                ]);
            }

            $reservation = Reservation::create([
                'schedule_id' => $schedule->schedule_id,
                'user_id' => $user->id,
                'passenger_name' => $validated['passenger_name'],
                'contact_information' => $user->email.' / '.$validated['phone'],
                'seat_number' => $validated['seat_number'],
                'reservation_date' => today(),
                'status' => 'pending',
            ]);

            $schedule->decrement('available_seats');

            return $reservation;
        });

        Mail::to($user->email)->send(
            new ReservationConfirmation($reservation->load('schedule.bus', 'schedule.route'))
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your reservation request was sent for approval.',
        ]);

        return redirect()->route('booking.index');
    }
}
