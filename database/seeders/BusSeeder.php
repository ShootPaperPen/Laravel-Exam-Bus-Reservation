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
                'driver_name' => 'Eduardo Villanueva',
                'departure_location' => 'Cubao, Quezon City',
                'destination' => 'Baguio City',
                'departure_time' => $departureDate->copy()->setTime(6, 0), 'arrival_time' =>$departureDate->copy()->setTime(11, 30),
            ],
            [
                'bus_number' => 1002,
                'seating_capacity' => 49,
                'driver_name' => 'Roberto Dizon',
                'departure_location' => 'Pasay City',
                'destination' => 'San Fernando, La Union',
                'departure_time' => $departureDate->copy()->setTime(8, 30), 'arrival_time' =>$departureDate->copy()->setTime(14, 0),
            ],
            [
                'bus_number' => 1003,
                'seating_capacity' => 30,
                'driver_name' => 'Marites Navarro',
                'departure_location' => 'Baguio City',
                'destination' => 'Cubao, Quezon City',
                'departure_time' => $departureDate->copy()->setTime(13, 30), 'arrival_time' =>$departureDate->copy()->setTime(19, 0),
            ],
            [
                'bus_number' => 1004,
                'seating_capacity' => 48,
                'driver_name' => 'Danilo Pascual',
                'departure_location' => 'Cebu City',
                'destination' => 'Dumaguete City',
                'departure_time' => $departureDate->copy()->setTime(7, 15), 'arrival_time' =>$departureDate->copy()->setTime(12, 0),
            ],
            [
                'bus_number' => 1005,
                'seating_capacity' => 40,
                'driver_name' => 'Teresita Aquino',
                'departure_location' => 'San Fernando, La Union',
                'destination' => 'Pasay City',
                'departure_time' => $departureDate->copy()->setTime(15, 30), 'arrival_time' =>$departureDate->copy()->setTime(21, 0),
            ],
            [
                'bus_number' => 1006,
                'seating_capacity' => 45,
                'driver_name' => 'Ricardo Bautista',
                'departure_location' => 'PITX, Parañaque',
                'destination' => 'Batangas Pier',
                'departure_time' => $departureDate->copy()->setTime(5, 30), 'arrival_time' =>$departureDate->copy()->setTime(8, 0),
            ],
            [
                'bus_number' => 1007,
                'seating_capacity' => 42,
                'driver_name' => 'Fernando Soriano',
                'departure_location' => 'Cubao, Quezon City',
                'destination' => 'Legazpi City, Albay',
                'departure_time' => $departureDate->copy()->setTime(19, 0), 'arrival_time' =>$departureDate->copy()->addDay()->setTime(5, 30),
            ],
            [
                'bus_number' => 1008,
                'seating_capacity' => 40,
                'driver_name' => 'Gerry Mercado',
                'departure_location' => 'PITX, Parañaque',
                'destination' => 'Tagaytay City',
                'departure_time' => $departureDate->copy()->setTime(9, 0), 'arrival_time' =>$departureDate->copy()->setTime(11, 15),
            ],
            [
                'bus_number' => 1009,
                'seating_capacity' => 45,
                'driver_name' => 'Ramon Ocampo',
                'departure_location' => 'Davao City',
                'destination' => 'General Santos City',
                'departure_time' => $departureDate->copy()->setTime(7, 0), 'arrival_time' =>$departureDate->copy()->setTime(10, 30),
            ],
            [
                'bus_number' => 1010,
                'seating_capacity' => 45,
                'driver_name' => 'Rolando Castillejos',
                'departure_location' => 'Iloilo City',
                'destination' => 'Bacolod City',
                'departure_time' => $departureDate->copy()->setTime(10, 0), 'arrival_time' =>$departureDate->copy()->setTime(13, 0),
            ],
        ];

        foreach ($buses as$bus) {
            Bus::updateOrCreate(
                ['bus_number' => $bus['bus_number']],$bus,
            );
        }
    }
}