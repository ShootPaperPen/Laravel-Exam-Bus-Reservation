<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bus;
use App\Models\Route;
use App\Models\Schedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $search    = $request->string('search')->trim()->value();
        $sort      = in_array($request->input('sort'), ['departure_date', 'departure_time', 'available_seats', 'fare']) ? $request->input('sort') : 'departure_date';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';

        $trashedSchedules = [];
        if ($request->user()->role?->value === 'admin') {
            $trashedSchedules = Schedule::onlyTrashed()->orderBy('departure_date')->get(['schedule_id', 'departure_date', 'deleted_at'])->toArray();
        }

        $schedules = Schedule::query()
            ->with(['bus:bus_id,bus_number', 'route:route_id,route_name'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('departure_date', 'like', "%{$search}%")
                        ->orWhereHas('bus', fn ($q) => $q->where('bus_number', 'like', "%{$search}%"))
                        ->orWhereHas('route', fn ($q) => $q->where('route_name', 'like', "%{$search}%"));
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->through(fn ($s) => [
                'schedule_id'    => $s->schedule_id,
                'bus_id'         => $s->bus_id,
                'route_id'       => $s->route_id,
                'departure_date' => $s->departure_date,
                'departure_time' => $s->departure_time,
                'available_seats'=> $s->available_seats,
                'fare'           => $s->fare,
                'bus'            => $s->bus   ? ['bus_number'  => $s->bus->bus_number]   : null,
                'route'          => $s->route ? ['route_name'  => $s->route->route_name] : null,
            ])
            ->withQueryString();

        $buses  = Bus::get(['bus_id', 'bus_number']);
        $routes = Route::get(['route_id', 'route_name']);

        $filters = [
            'search' => $search, 
            'sort' => $sort, 
            'direction' => $direction
        ];

        return Inertia::render('admin/schedule', compact('schedules', 'buses', 'routes', 'trashedSchedules', 'filters'));
    }

    public function store(Request $request): RedirectResponse
    {
        $newSchedule = $request->validate([
            'bus_id'         => ['required', 'integer', 'exists:buses,bus_id'],
            'route_id'       => ['required', 'integer', 'exists:routes,route_id'],
            'departure_date' => ['required', 'date'],
            'departure_time' => ['required', 'date_format:H:i'],
            'available_seats'=> ['required', 'integer', 'min:1'],
            'fare'           => ['required', 'numeric', 'min:0'],
        ]);

        $bus = Bus::query()->whereKey((int) $newSchedule['bus_id'])->firstOrFail();

        if ($newSchedule['available_seats'] > $bus->seating_capacity) {
            return back()
                ->withErrors(['available_seats' => 'Available seats cannot exceed the bus seating capacity.'])
                ->withInput();
        }

        Schedule::create($newSchedule);

        return back()->with('success', 'Successfully created new schedule.');
    }

    public function update(Request $request, Schedule $schedule): RedirectResponse
    {
        $validated = $request->validate([
            'bus_id'         => ['required', 'integer', 'exists:buses,bus_id'],
            'route_id'       => ['required', 'integer', 'exists:routes,route_id'],
            'departure_date' => ['required', 'date'],
            'departure_time' => ['required', 'date_format:H:i'],
            'available_seats'=> ['required', 'integer', 'min:0'],
            'fare'           => ['required', 'numeric', 'min:0'],
        ]);

        $bus = Bus::query()->whereKey((int) $validated['bus_id'])->firstOrFail();
        $reservedSeats = $schedule->reservations()->count();

        if ($validated['available_seats'] > $bus->seating_capacity - $reservedSeats) {
            throw ValidationException::withMessages([
                'available_seats' => 'Available seats cannot exceed capacity after current reservations.',
            ]);
        }

        if ($schedule->reservations()->exists()) {
            $highestReservedSeat = $schedule->reservations()->max('seat_number');

            if ($highestReservedSeat > $bus->seating_capacity) {
                throw ValidationException::withMessages([
                    'bus_id' => 'The selected bus does not have enough seats for existing reservations.',
                ]);
            }
        }

        $schedule->update($validated);

        return back()->with('success', 'Schedule updated successfully.');
    }

    public function destroy(Schedule $schedule): RedirectResponse
    {
        if ($schedule->reservations()->whereIn('status', ['pending', 'confirmed'])->exists()) {
            return back()->with('error', 'Cannot delete schedule: it has pending or confirmed reservations. Cancel or complete them first.');
        }

        $schedule->delete();

        return back()->with('success', 'Schedule moved to trash.');
    }

    public function restore(Request $request, int $schedule_id): RedirectResponse
    {
        $schedule = Schedule::withTrashed()->findOrFail($schedule_id);

        if ($schedule->bus->trashed() || $schedule->route->trashed()) {
            return back()->with('error', 'Cannot restore schedule: its bus or route has been deleted.');
        }

        $schedule->restore();

        return back()->with('success', 'Schedule restored successfully.');
    }
}
