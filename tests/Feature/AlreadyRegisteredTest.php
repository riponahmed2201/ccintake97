<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AlreadyRegisteredTest extends TestCase
{
    use RefreshDatabase;

    public function test_check_reports_a_registered_email_regardless_of_case(): void
    {
        User::factory()->create(['email' => 'member@example.com']);

        $this->postJson('/register-alumni/check-email', ['email' => 'Member@Example.com'])
            ->assertOk()
            ->assertExactJson(['registered' => true]);

        $this->postJson('/register-alumni/check-email', ['email' => 'new@example.com'])
            ->assertExactJson(['registered' => false]);
    }

    public function test_submitting_a_registered_email_says_already_registered(): void
    {
        User::factory()->create(['email' => 'member@example.com'])->delete();

        $this->post('/register-alumni', [
            'name' => 'Member',
            'email' => 'MEMBER@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertSessionHasErrors(['email' => 'Already registered. Please sign in.']);

        $this->assertGuest();
    }
}
