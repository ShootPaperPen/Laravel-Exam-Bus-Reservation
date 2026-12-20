<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BusController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $sort = in_array($request->input('sort'), ['bus_number', 'driver_name', 'seating_capacity']) ? $request->input('sort') : 'bus_number';
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';

        $trashedBuses = [];
        if ($request->user()->role?->value === 'admin') {
            $trashedBuses = Bus::onlyTrashed()->orderBy('bus_number')->get(['bus_id', 'bus_number', 'deleted_at'])->toArray();
        }

        $buses = Bus::query()
            ->with(['nextSchedule' => function ($query) {
                $query->with('route')
                    ->where('departure_date', '>=', today())
                    ->whereHas('route', fn ($q) => $q->whereNull('deleted_at'))
                    ->orderBy('departure_date')
                    ->orderBy('departure_time');
            }])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('bus_number', 'like', "%{$search}%")
                        ->orWhere('driver_name', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->through(fn (Bus $bus) => [
                'bus_id'          => $bus->bus_id,
                'bus_number'      => $bus->bus_number,
                'seating_capacity'=> $bus->seating_capacity,
                'driver_name'     => $bus->driver_name,
                'next_schedule'   => $bus->nextSchedule ? [
                    'route' => $bus->nextSchedule->route ? [
                        'route_name'        => $bus->nextSchedule->route->route_name,
                        'departure_location'=> $bus->nextSchedule->route->departure_location,
                        'destination'       => $bus->nextSchedule->route->destination,
                    ] : null,
                    'departure_date' => $bus->nextSchedule->departure_date,
                    'departure_time' => $bus->nextSchedule->departure_time,
                ] : null,
            ])
            ->withQueryString();

        $filters = [
            'search' => $search, 
            'sort' => $sort, 
            'direction' => $direction
        ];

        return Inertia::render('admin/bus', compact('buses', 'trashedBuses', 'filters'));
    }

    public function store(Request $request): RedirectResponse
    {
        Bus::create($this->validatedBus($request));

        return back()->with('success', 'Bus created successfully.');
    }

    public function update(Request $request, Bus $bus): RedirectResponse
    {
        $validated = $this->validatedBus($request, $bus);

        DB::transaction(function () use ($validated, $bus) {
            $bus = Bus::query()->lockForUpdate()->whereKey($bus->getKey())->firstOrFail();

            foreach ($bus->schedules as $schedule) {
                $highestReservedSeat = $schedule->reservations()->max('seat_number');

                if ($highestReservedSeat !== null && $highestReservedSeat > $validated['seating_capacity']) {
                    throw ValidationException::withMessages([
                        'seating_capacity' => 'Capacity cannot be lower than an already reserved seat.',
                    ]);
                }

                $reservedSeats = $schedule->reservations()->count();
                $schedule->update([
                    'available_seats' => $validated['seating_capacity'] - $reservedSeats,
                ]);
            }

            $bus->update($validated);
        });

        return back()->with('success', 'Bus updated successfully.');
    }

    public function destroy(Bus $bus): RedirectResponse
    {
        if ($bus->schedules()->exists()) {
            return back()->with('error', 'Cannot delete bus: it has associated schedules. Remove or reassign schedules first.');
        }

        $bus->delete();

        return back()->with('success', 'Bus moved to trash.');
    }

    public function restore(Request $request, int $bus_id): RedirectResponse
    {
        $bus = Bus::withTrashed()->findOrFail($bus_id);

        if (Bus::where('bus_number', $bus->bus_number)->whereNull('deleted_at')->exists()) {
            return back()->with('error', 'Cannot restore: an active bus already uses this bus number.');
        }

        $bus->restore();

        return back()->with('success', 'Bus restored successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedBus(Request $request, ?Bus $bus = null): array
    {
        return $request->validate([
            'bus_number'       => ['required', 'integer', 'min:1', Rule::unique('buses', 'bus_number')->ignore($bus?->bus_id, 'bus_id')->withoutTrashed()],
            'seating_capacity' => ['required', 'integer', 'min:1'],
            'driver_name'      => ['required', 'string', 'max:255'],
            'departure_location'=> ['nullable', 'string', 'max:255'],
            'destination'      => ['nullable', 'string', 'max:255'],
            'departure_time'   => ['nullable', 'date'],
            'arrival_time'     => ['nullable', 'date'],
        ]);
    }
}
