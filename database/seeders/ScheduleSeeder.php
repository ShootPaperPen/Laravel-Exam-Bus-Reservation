<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\Route;
use App\Models\Schedule;
use Illuminate\Database\Seeder;

class ScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $departureDate = today()->addDay()->toDateString();

        $schedules = [
            ['bus_number' => 1001, 'route_name' => 'Cubao to Baguio', 'departure_time' => '06:00', 'fare' => 620],
            ['bus_number' => 1002, 'route_name' => 'Pasay to La Union', 'departure_time' => '08:30', 'fare' => 540],
            ['bus_number' => 1003, 'route_name' => 'Baguio to Cubao', 'departure_time' => '13:30', 'fare' => 620],
            ['bus_number' => 1004, 'route_name' => 'Cebu to Dumaguete', 'departure_time' => '07:15', 'fare' => 480],
            ['bus_number' => 1005, 'route_name' => 'La Union to Pasay', 'departure_time' => '15:30', 'fare' => 540],
            ['bus_number' => 1006, 'route_name' => 'PITX to Batangas Pier', 'departure_time' => '05:30', 'fare' => 235],
            ['bus_number' => 1007, 'route_name' => 'Cubao to Legazpi', 'departure_time' => '19:00', 'fare' => 1150],
            ['bus_number' => 1008, 'route_name' => 'PITX to Tagaytay', 'departure_time' => '09:00', 'fare' => 135],
            ['bus_number' => 1009, 'route_name' => 'Davao to General Santos', 'departure_time' => '07:00', 'fare' => 350],
            ['bus_number' => 1010, 'route_name' => 'Iloilo to Bacolod', 'departure_time' => '10:00', 'fare' => 320],
        ];

        foreach ($schedules as $scheduleData) {
            $bus = Bus::query()
                ->where('bus_number', $scheduleData['bus_number'])
                ->firstOrFail();
            $route = Route::query()
                ->where('route_name', $scheduleData['route_name'])
                ->firstOrFail();

            Schedule::updateOrCreate(
                [
                    'bus_id' => $bus->bus_id,
                    'route_id' => $route->route_id,
                ],
                [
                    'departure_date' => $departureDate,
                    'departure_time' => $scheduleData['departure_time'],
                    'available_seats' => $bus->seating_capacity,
                    'fare' => $scheduleData['fare'],
                ],
            );
        }
    }
}