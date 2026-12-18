<?php

namespace Tests\Feature;

use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_employees_can_use_operations_pages_but_not_users_or_logs(): void
    {
        $employee = User::factory()->employee()->create();

        $this->actingAs($employee)
            ->get(route('admin.manage-buses.index'))
            ->assertOk();

        $this->get(route('admin.users.index'))->assertForbidden();
        $this->get(route('admin.logs.index'))->assertForbidden();
    }

    public function test_customers_cannot_access_staff_pages(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('admin.manage-buses.index'))
            ->assertForbidden();
    }

    public function test_administrators_can_view_users_and_audit_logs(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get(route('admin.users.index'))
            ->assertOk();

        $this->get(route('admin.logs.index'))->assertOk();
    }

    public function test_an_administrator_can_create_an_employee_and_the_action_is_logged(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'name' => 'New Employee',
                'email' => 'employee@example.com',
                'role' => 'employee',
                'password' => 'strong-password',
                'password_confirmation' => 'strong-password',
            ])
            ->assertRedirect();

        $employee = User::where('email', 'employee@example.com')->firstOrFail();
        $this->assertSame('employee', $employee->role->value);
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $admin->id,
            'entity' => 'User',
            'entity_id' => (string) $employee->id,
            'action' => 'created',
        ]);
    }

    public function test_an_employee_can_edit_operations_records_and_the_action_is_logged(): void
    {
        $employee = User::factory()->employee()->create();
        $bus = Bus::create([
            'bus_number' => 101,
            'seating_capacity' => 20,
            'driver_name' => 'Taylor Driver',
            'departure_location' => 'Manila',
            'destination' => 'Baguio',
            'departure_time' => today()->addDay()->setTime(8, 0),
            'arrival_time' => today()->addDay()->setTime(14, 0),
        ]);

        $this->actingAs($employee)
            ->patch(route('admin.manage-buses.update', $bus), [
                'bus_number' => 101,
                'seating_capacity' => 24,
                'driver_name' => 'Updated Driver',
                'departure_location' => 'Manila',
                'destination' => 'Baguio',
                'departure_time' => today()->addDay()->setTime(8, 0)->toDateTimeString(),
                'arrival_time' => today()->addDay()->setTime(14, 0)->toDateTimeString(),
            ])
            ->assertRedirect();

        $this->assertSame(24, $bus->fresh()->seating_capacity);
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $employee->id,
            'entity' => 'Bus',
            'entity_id' => (string) $bus->bus_id,
            'action' => 'updated',
        ]);
    }

    public function test_an_administrator_can_change_user_roles_without_removing_the_last_admin(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->patch(route('admin.users.update', $otherAdmin), [
                'name' => $otherAdmin->name,
                'email' => $otherAdmin->email,
                'role' => 'employee',
            ])
            ->assertRedirect();

        $this->assertSame('employee', $otherAdmin->fresh()->role->value);

        $this->patch(route('admin.users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'employee',
        ])->assertSessionHasErrors('role');
    }

    public function test_customers_cannot_view_another_customers_reservation(): void
    {
        $customer = User::factory()->create();
        $owner = User::factory()->create();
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
        $schedule = Schedule::create([
            'bus_id' => $bus->bus_id,
            'route_id' => $route->route_id,
            'departure_date' => today()->addDay(),
            'departure_time' => '08:00',
            'available_seats' => 19,
            'fare' => 520,
        ]);
        $reservation = Reservation::create([
            'user_id' => $owner->id,
            'schedule_id' => $schedule->schedule_id,
            'passenger_name' => $owner->name,
            'contact_information' => $owner->email,
            'seat_number' => 1,
            'reservation_date' => today(),
            'status' => 'pending',
        ]);

        $this->actingAs($customer)
            ->get(route('customer.reservations.show', $reservation))
            ->assertNotFound();
    }
}
