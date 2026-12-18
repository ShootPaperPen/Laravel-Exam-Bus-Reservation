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
                'route_name' => 'Manila to Baguio',
                'departure_location' => 'Manila',
                'destination' => 'Baguio',
                'distance' => 250,
                'duration' => 6,
            ],
            [
                'route_name' => 'Manila to La Union',
                'departure_location' => 'Manila',
                'destination' => 'La Union',
                'distance' => 270,
                'duration' => 5,
            ],
            [
                'route_name' => 'Baguio to Manila',
                'departure_location' => 'Baguio',
                'destination' => 'Manila',
                'distance' => 250,
                'duration' => 6,
            ],
            [
                'route_name' => 'Cebu to Dumaguete',
                'departure_location' => 'Cebu',
                'destination' => 'Dumaguete',
                'distance' => 170,
                'duration' => 4,
            ],
            [
                'route_name' => 'La Union to Manila',
                'departure_location' => 'La Union',
                'destination' => 'Manila',
                'distance' => 270,
                'duration' => 5,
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
