<?php

namespace Database\Seeders;

use App\Models\Route;
use Illuminate\Database\Seeder;

class RouteSeeder extends Seeder
{
    public function run(): void
    {
        $routes = [
            [
                'route_name' => 'Cubao to Baguio',
                'departure_location' => 'Cubao, Quezon City',
                'destination' => 'Baguio City',
                'distance' => 245,
                'duration' => 5.5,
            ],
            [
                'route_name' => 'Pasay to La Union',
                'departure_location' => 'Pasay City',
                'destination' => 'San Fernando, La Union',
                'distance' => 270,
                'duration' => 5.5,
            ],
            [
                'route_name' => 'Baguio to Cubao',
                'departure_location' => 'Baguio City',
                'destination' => 'Cubao, Quezon City',
                'distance' => 245,
                'duration' => 5.5,
            ],
            [
                'route_name' => 'Cebu to Dumaguete',
                'departure_location' => 'Cebu City',
                'destination' => 'Dumaguete City',
                'distance' => 170,
                'duration' => 4.75,
            ],
            [
                'route_name' => 'La Union to Pasay',
                'departure_location' => 'San Fernando, La Union',
                'destination' => 'Pasay City',
                'distance' => 270,
                'duration' => 5.5,
            ],
            [
                'route_name' => 'PITX to Batangas Pier',
                'departure_location' => 'PITX, Parañaque',
                'destination' => 'Batangas Pier',
                'distance' => 110,
                'duration' => 2.5,
            ],
            [
                'route_name' => 'Cubao to Legazpi',
                'departure_location' => 'Cubao, Quezon City',
                'destination' => 'Legazpi City, Albay',
                'distance' => 475,
                'duration' => 10.5,
            ],
            [
                'route_name' => 'PITX to Tagaytay',
                'departure_location' => 'PITX, Parañaque',
                'destination' => 'Tagaytay City',
                'distance' => 60,
                'duration' => 2.25,
            ],
            [
                'route_name' => 'Davao to General Santos',
                'departure_location' => 'Davao City',
                'destination' => 'General Santos City',
                'distance' => 150,
                'duration' => 3.5,
            ],
            [
                'route_name' => 'Iloilo to Bacolod',
                'departure_location' => 'Iloilo City',
                'destination' => 'Bacolod City',
                'distance' => 45,
                'duration' => 3,
            ],
        ];

        foreach ($routes as $route) {
            Route::updateOrCreate(
                ['route_name' => $route['route_name']],
                $route,
            );
        }
    }
}