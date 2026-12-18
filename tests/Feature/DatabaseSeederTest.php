<?php

namespace Tests\Feature;

use App\Models\Bus;
use App\Models\Route;
use App\Models\Schedule;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_default_seeder_creates_related_bus_data_without_users(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('buses', 5);
        $this->assertDatabaseCount('routes', 5);
        $this->assertDatabaseCount('schedules', 5);
        $this->assertDatabaseCount('reservations', 8);
        $this->assertDatabaseCount('users', 0);

        $bus = Bus::query()->where('bus_number', 1001)->firstOrFail();
        $route = Route::query()->where('route_name', 'Manila to Baguio')->firstOrFail();
        $schedule = Schedule::query()
            ->where('bus_id', $bus->bus_id)
            ->where('route_id', $route->route_id)
            ->firstOrFail();

        $this->assertSame(43, $schedule->available_seats);
        $this->assertSame(2, $schedule->reservations()->count());
    }
}
