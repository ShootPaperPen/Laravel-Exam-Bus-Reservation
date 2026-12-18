<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_creates_a_customer_account(): void
    {
        $this->get('/register')->assertOk();

        $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'admin',
        ])->assertRedirect();

        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
            'role' => UserRole::Customer->value,
        ]);
        $this->assertSame(UserRole::Customer, User::where('email', 'test@example.com')->firstOrFail()->role);
    }
}
