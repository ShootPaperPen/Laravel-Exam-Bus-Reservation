<?php

namespace Tests\Feature;

use Database\Seeders\BusSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_bus_seeder_can_be_run_more_than_once(): void
    {
        $this->seed(BusSeeder::class);
        $this->seed(BusSeeder::class);

        $this->assertDatabaseCount('buses', 5);
        $this->assertDatabaseHas('buses', [
            'bus_number' => 1001,
            'seating_capacity' => 45,
            'departure_location' => 'Manila',
            'destination' => 'Baguio',
        ]);
    }
}
