<?php

namespace Tests\Feature;

use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
    }

    public function test_employee_users_can_visit_the_operations_dashboard(): void
    {
        $this->actingAs(User::factory()->employee()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('stats')
                ->has('latestReservations'),
            );
    }

    public function test_customers_see_only_their_reservations_on_the_dashboard(): void
    {
        $customer = User::factory()->create();
        $otherCustomer = User::factory()->create();
        $schedule = $this->createSchedule();

        $reservation = Reservation::create([
            'user_id' => $customer->id,
            'schedule_id' => $schedule->schedule_id,
            'passenger_name' => $customer->name,
            'contact_information' => $customer->email,
            'seat_number' => 1,
            'reservation_date' => today(),
            'status' => 'pending',
        ]);
        Reservation::create([
            'user_id' => $otherCustomer->id,
            'schedule_id' => $schedule->schedule_id,
            'passenger_name' => $otherCustomer->name,
            'contact_information' => $otherCustomer->email,
            'seat_number' => 2,
            'reservation_date' => today(),
            'status' => 'confirmed',
        ]);

        $this->actingAs($customer)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/dashboard')
                ->has('reservations', 1)
                ->where('reservations.0.reservation_id', $reservation->reservation_id),
            );
    }

    private function createSchedule(): Schedule
    {
        $bus = Bus::create([
            'bus_number' => 101,
            'seating_capacity' => 20,
            'driver_name' => 'Taylor Driver',
            'departure_location' => 'Manila',
            'destination' => 'Baguio',
            'departure_time' => today()->addDay()->setTime(8, 0),
            'arrival_time' => today()->addDay()->setTime(14, 0),
        ]);

        $route = BusRoute::create([
            'route_name' => 'Manila to Baguio',
            'departure_location' => 'Manila',
            'destination' => 'Baguio',
            'distance' => 250,
            'duration' => 6,
        ]);

        return Schedule::create([
            'bus_id' => $bus->bus_id,
            'route_id' => $route->route_id,
            'departure_date' => today()->addDay(),
            'departure_time' => '08:00',
            'available_seats' => 20,
            'fare' => 520,
        ]);
    }
}
