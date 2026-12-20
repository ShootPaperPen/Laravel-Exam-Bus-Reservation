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
                'route_name' => 'Cubao to Baguio',
                'passengers' => [
                    ['seat_number' => 2, 'name' => 'Angelo Ramos', 'contact' => 'angelo.ramos@example.com / +639171234501', 'status' => 'confirmed'],
                    ['seat_number' => 3, 'name' => 'Camille Mendoza', 'contact' => 'camille.mendoza@example.com / +639181234502', 'status' => 'confirmed'],
                    ['seat_number' => 12, 'name' => 'Jerome dela Cruz', 'contact' => 'jerome.delacruz@example.com / +639191234503', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1002,
                'route_name' => 'Pasay to La Union',
                'passengers' => [
                    ['seat_number' => 5, 'name' => 'Bea Alonzo-Reyes', 'contact' => 'bea.reyes@example.com / +639201234504', 'status' => 'confirmed'],
                    ['seat_number' => 6, 'name' => 'Mark Anthony Tan', 'contact' => 'mark.tan@example.com / +639211234505', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1003,
                'route_name' => 'Baguio to Cubao',
                'passengers' => [
                    ['seat_number' => 7, 'name' => 'Clarissa Lim', 'contact' => 'clarissa.lim@example.com / +639221234506', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1004,
                'route_name' => 'Cebu to Dumaguete',
                'passengers' => [
                    ['seat_number' => 1, 'name' => 'Joshua Fernandez', 'contact' => 'joshua.fernandez@example.com / +639231234507', 'status' => 'confirmed'],
                    ['seat_number' => 2, 'name' => 'Nicole Uy', 'contact' => 'nicole.uy@example.com / +639241234508', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1005,
                'route_name' => 'La Union to Pasay',
                'passengers' => [
                    ['seat_number' => 4, 'name' => 'Paolo Torres', 'contact' => 'paolo.torres@example.com / +639251234509', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1006,
                'route_name' => 'PITX to Batangas Pier',
                'passengers' => [
                    ['seat_number' => 8, 'name' => 'Katrina Gonzales', 'contact' => 'katrina.gonzales@example.com / +639261234510', 'status' => 'confirmed'],
                    ['seat_number' => 9, 'name' => 'Christian Bautista', 'contact' => 'christian.bautista@example.com / +639271234511', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1007,
                'route_name' => 'Cubao to Legazpi',
                'passengers' => [
                    ['seat_number' => 15, 'name' => 'Erika Mae Salazar', 'contact' => 'erika.salazar@example.com / +639281234512', 'status' => 'confirmed'],
                    ['seat_number' => 16, 'name' => 'Gabriel Pascual', 'contact' => 'gabriel.pascual@example.com / +639291234513', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1008,
                'route_name' => 'PITX to Tagaytay',
                'passengers' => [
                    ['seat_number' => 3, 'name' => 'Sophia Mercado', 'contact' => 'sophia.mercado@example.com / +639351234514', 'status' => 'confirmed'],
                ],
            ],
            [
                'bus_number' => 1009,
                'route_name' => 'Davao to General Santos',
                'passengers' => [
                    ['seat_number' => 10, 'name' => 'Rico Santos', 'contact' => 'rico.santos@example.com / +639361234515', 'status' => 'confirmed'],
                    ['seat_number' => 11, 'name' => 'Lourdes Magbanua', 'contact' => 'lourdes.magbanua@example.com / +639391234516', 'status' => 'pending'],
                ],
            ],
            [
                'bus_number' => 1010,
                'route_name' => 'Iloilo to Bacolod',
                'passengers' => [
                    ['seat_number' => 6, 'name' => 'Rafael Villanueva', 'contact' => 'rafael.villanueva@example.com / +639451234517', 'status' => 'confirmed'],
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