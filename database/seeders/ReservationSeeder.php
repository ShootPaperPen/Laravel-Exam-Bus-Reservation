<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route;
use App\Models\Schedule;
use Illuminate\Database\Seeder;

class ReservationSeeder extends Seeder
{
    public function run(): void
    {
        $departureDate = today()->addDay()->toDateString();

        $reservationGroups = [
            [
                'bus_number' => 1001,
                'route_name' => 'Manila to Baguio',
                'passengers' => [
                    ['seat_number' => 2, 'name' => 'Alex Taylor', 'contact' => 'alex.taylor@example.com / +639171234501', 'status' => 'confirmed'],
                    ['seat_number' => 3, 'name' => 'Jordan Lee', 'contact' => 'jordan.lee@example.com / +639171234502', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1002,
                'route_name' => 'Manila to La Union',
                'passengers' => [
                    ['seat_number' => 5, 'name' => 'Casey Morgan', 'contact' => 'casey.morgan@example.com / +639171234503', 'status' => 'confirmed'],
                    ['seat_number' => 6, 'name' => 'Riley Cruz', 'contact' => 'riley.cruz@example.com / +639171234504', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1003,
                'route_name' => 'Baguio to Manila',
                'passengers' => [
                    ['seat_number' => 7, 'name' => 'Sam Rivera', 'contact' => 'sam.rivera@example.com / +639171234505', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1004,
                'route_name' => 'Cebu to Dumaguete',
                'passengers' => [
                    ['seat_number' => 1, 'name' => 'Jamie Santos', 'contact' => 'jamie.santos@example.com / +639171234506', 'status' => 'confirmed'],
                    ['seat_number' => 2, 'name' => 'Drew Garcia', 'contact' => 'drew.garcia@example.com / +639171234507', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1005,
                'route_name' => 'La Union to Manila',
                'passengers' => [
                    ['seat_number' => 4, 'name' => 'Taylor Reyes', 'contact' => 'taylor.reyes@example.com / +639171234508', 'status' => 'confirmed'],
                ],
            ],
        ];

        foreach ($reservationGroups as $group) {
            $bus = Bus::query()
                ->where('bus_number', $group['bus_number'])
                ->firstOrFail();
            $route = Route::query()
                ->where('route_name', $group['route_name'])
                ->firstOrFail();
            $schedule = Schedule::query()
                ->where('bus_id', $bus->bus_id)
                ->where('route_id', $route->route_id)
                ->whereDate('departure_date', $departureDate)
                ->firstOrFail();

            foreach ($group['passengers'] as $passenger) {
                Reservation::updateOrCreate(
                    [
                        'schedule_id' => $schedule->schedule_id,
                        'seat_number' => $passenger['seat_number'],
                    ],
                    [
                        'passenger_name' => $passenger['name'],
                        'contact_information' => $passenger['contact'],
                        'reservation_date' => today()->toDateString(),
                        'status' => $passenger['status'],
                    ],
                );
            }

            $schedule->update([
                'available_seats' => max(
                    0,
                    $bus->seating_capacity - $schedule->reservations()->count(),
                ),
            ]);
        }
    }
}
