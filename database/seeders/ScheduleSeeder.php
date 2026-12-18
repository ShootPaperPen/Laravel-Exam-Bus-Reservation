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
            ['bus_number' => 1001, 'route_name' => 'Manila to Baguio', 'departure_time' => '07:00', 'fare' => 520],
            ['bus_number' => 1002, 'route_name' => 'Manila to La Union', 'departure_time' => '09:00', 'fare' => 390],
            ['bus_number' => 1003, 'route_name' => 'Baguio to Manila', 'departure_time' => '14:30', 'fare' => 520],
            ['bus_number' => 1004, 'route_name' => 'Cebu to Dumaguete', 'departure_time' => '08:15', 'fare' => 650],
            ['bus_number' => 1005, 'route_name' => 'La Union to Manila', 'departure_time' => '16:00', 'fare' => 450],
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
