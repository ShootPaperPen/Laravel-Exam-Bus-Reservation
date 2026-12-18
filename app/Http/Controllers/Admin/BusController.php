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
    public function index(): Response
    {
        return Inertia::render('admin/bus', [
            'buses' => Bus::query()->orderBy('bus_number')->get(),
        ]);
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

    /**
     * @return array<string, mixed>
     */
    private function validatedBus(Request $request, ?Bus $bus = null): array
    {
        return $request->validate([
            'bus_number' => ['required', 'integer', 'min:1', Rule::unique('buses', 'bus_number')->ignore($bus?->bus_id, 'bus_id')],
            'seating_capacity' => ['required', 'integer', 'min:1'],
            'driver_name' => ['required', 'string', 'max:255'],
            'departure_location' => ['required', 'string', 'max:255'],
            'destination' => ['required', 'string', 'max:255'],
            'departure_time' => ['required', 'date'],
            'arrival_time' => ['required', 'date'],
        ]);
    }
}
