<?php

namespace Database\Seeders;

use App\Models\Bus;
use Illuminate\Database\Seeder;

class BusSeeder extends Seeder
{
    public function run(): void
    {
        $departureDate = now()->addDay()->startOfDay();

        $buses = [
            [
                'bus_number' => 1001,
                'seating_capacity' => 45,
                'driver_name' => 'Maria Santos',
                'departure_location' => 'Manila',
                'destination' => 'Baguio',
                'departure_time' => $departureDate->copy()->setTime(7, 0),
                'arrival_time' => $departureDate->copy()->setTime(12, 45),
            ],
            [
                'bus_number' => 1002,
                'seating_capacity' => 40,
                'driver_name' => 'Jose Reyes',
                'departure_location' => 'Manila',
                'destination' => 'La Union',
                'departure_time' => $departureDate->copy()->setTime(9, 0),
                'arrival_time' => $departureDate->copy()->setTime(14, 15),
            ],
            [
                'bus_number' => 1003,
                'seating_capacity' => 30,
                'driver_name' => 'Ana Cruz',
                'departure_location' => 'Baguio',
                'destination' => 'Manila',
                'departure_time' => $departureDate->copy()->setTime(14, 30),
                'arrival_time' => $departureDate->copy()->setTime(20, 15),
            ],
            [
                'bus_number' => 1004,
                'seating_capacity' => 48,
                'driver_name' => 'Marco Garcia',
                'departure_location' => 'Cebu',
                'destination' => 'Dumaguete',
                'departure_time' => $departureDate->copy()->setTime(8, 15),
                'arrival_time' => $departureDate->copy()->setTime(12, 15),
            ],
            [
                'bus_number' => 1005,
                'seating_capacity' => 40,
                'driver_name' => 'Liza Mendoza',
                'departure_location' => 'La Union',
                'destination' => 'Manila',
                'departure_time' => $departureDate->copy()->setTime(16, 0),
                'arrival_time' => $departureDate->copy()->setTime(21, 15),
            ],
        ];

        foreach ($buses as $bus) {
            Bus::updateOrCreate(
                ['bus_number' => $bus['bus_number']],
                $bus,
            );
        }
    }
}
