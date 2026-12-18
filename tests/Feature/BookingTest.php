<?php

namespace Tests\Feature;

use App\Mail\ReservationConfirmation;
use App\Models\Bus;
use App\Models\Reservation;
use App\Models\Route as BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_trip_search_returns_schedules_matching_the_selected_route(): void
    {
        $schedule = $this->createSchedule();

        $this->get(route('booking.index', [
            'from' => 'Manila',
            'to' => 'Baguio',
        ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('booking/search')
                ->has('trips', 1)
                ->where('trips.0.schedule_id', $schedule->schedule_id)
                ->where('trips.0.fare', 520)
                ->where('trips.0.arrival_time', '14:00'),
            );
    }

    public function test_a_passenger_can_reserve_an_available_seat(): void
    {
        $schedule = $this->createSchedule();
        $customer = User::factory()->create(['email' => 'jamie@example.com']);
        Mail::fake();

        $this->actingAs($customer)->post(route('booking.store'), [
            'schedule_id' => $schedule->schedule_id,
            'seat_number' => 3,
            'passenger_name' => 'Jamie Passenger',
            'phone' => '+639123456789',
        ])->assertRedirect(route('booking.index'));

        $this->assertDatabaseHas('reservations', [
            'schedule_id' => $schedule->schedule_id,
            'user_id' => $customer->id,
            'seat_number' => 3,
            'passenger_name' => 'Jamie Passenger',
            'contact_information' => 'jamie@example.com / +639123456789',
            'status' => 'pending',
        ]);
        $this->assertSame(19, $schedule->fresh()->available_seats);
        Mail::assertSent(ReservationConfirmation::class, function (ReservationConfirmation $mail): bool {
            $content = $mail->render();

            return $mail->hasTo('jamie@example.com')
                && $mail->reservation->seat_number === 3
                && $mail->reservation->passenger_name === 'Jamie Passenger'
                && $mail->reservation->status === 'pending'
                && str_contains($content, 'Manila to Baguio')
                && str_contains($content, 'Seat: 3');
        });
    }

    public function test_a_seat_cannot_be_reserved_twice_or_exceed_bus_capacity(): void
    {
        $schedule = $this->createSchedule();
        Reservation::create([
            'schedule_id' => $schedule->schedule_id,
            'passenger_name' => 'Existing Passenger',
            'contact_information' => 'existing@example.com',
            'seat_number' => 3,
            'reservation_date' => today(),
            'status' => 'confirmed',
        ]);

        $payload = [
            'schedule_id' => $schedule->schedule_id,
            'seat_number' => 3,
            'passenger_name' => 'Jamie Passenger',
            'phone' => '+639123456789',
        ];
        $this->actingAs(User::factory()->create());

        $this->from(route('booking.seats', ['trip' => $schedule->schedule_id]))
            ->post(route('booking.store'), $payload)
            ->assertRedirect(route('booking.seats', ['trip' => $schedule->schedule_id]))
            ->assertSessionHasErrors('seat_number');

        $this->from(route('booking.seats', ['trip' => $schedule->schedule_id]))
            ->post(route('booking.store'), [...$payload, 'seat_number' => 21])
            ->assertSessionHasErrors('seat_number');

        $this->assertSame(20, $schedule->fresh()->available_seats);
        $this->assertDatabaseCount('reservations', 1);
    }

    public function test_admin_recorded_reservations_consume_available_seats(): void
    {
        $schedule = $this->createSchedule();

        $employee = User::factory()->employee()->create();
        $this->actingAs($employee)
            ->post(route('admin.manage-reservations.store'), [
                'schedule_id' => $schedule->schedule_id,
                'passenger_name' => 'Admin Passenger',
                'contact_information' => 'admin@example.com',
                'seat_number' => 4,
            ])
            ->assertRedirect();

        $this->assertSame(19, $schedule->fresh()->available_seats);
        $this->assertDatabaseHas('reservations', [
            'schedule_id' => $schedule->schedule_id,
            'seat_number' => 4,
            'status' => 'pending',
        ]);
    }

    public function test_an_employee_can_approve_a_pending_reservation_and_notify_the_customer(): void
    {
        $schedule = $this->createSchedule();
        $customer = User::factory()->create(['email' => 'jamie@example.com']);
        $reservation = Reservation::create([
            'user_id' => $customer->id,
            'schedule_id' => $schedule->schedule_id,
            'passenger_name' => 'Jamie Passenger',
            'contact_information' => 'jamie@example.com / +639123456789',
            'seat_number' => 3,
            'reservation_date' => today(),
            'status' => 'pending',
        ]);
        Mail::fake();

        $this->actingAs(User::factory()->employee()->create())
            ->patch(route('admin.manage-reservations.approve', $reservation))
            ->assertRedirect();

        $this->assertSame('confirmed', $reservation->fresh()->status);
        Mail::assertSent(ReservationConfirmation::class, fn (ReservationConfirmation $mail): bool => $mail->hasTo('jamie@example.com')
            && $mail->reservation->status === 'confirmed');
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
