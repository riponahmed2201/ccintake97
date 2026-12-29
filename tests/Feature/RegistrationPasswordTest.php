<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RegistrationPasswordTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('weakPasswords')]
    public function test_weak_passwords_are_rejected(string $password): void
    {
        $this->register($password)->assertSessionHasErrors('password');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
    }

    /** @return array<string, array{string}> */
    public static function weakPasswords(): array
    {
        return [
            'only numbers' => ['1234567890'],
            'no capital letter' => ['cadet1997'],
            'no small letter' => ['CADET1997'],
            'no number' => ['CadetCollege'],
            'only letters' => ['abcdefghij'],
            'too short' => ['Abc123'],
        ];
    }

    public function test_capital_small_and_number_are_accepted_without_a_special_character(): void
    {
        $this->seed();

        $this->register('Cadet1997')->assertSessionHasNoErrors();

        $this->assertDatabaseHas('users', ['email' => 'new@example.com']);
    }

    public function test_a_new_member_is_sent_to_the_login_page_and_can_sign_in(): void
    {
        $this->seed();

        $this->followingRedirects();
        $this->register('Cadet1997')->assertInertia(fn ($page) => $page
            ->component('auth/login')
            ->where('status', fn (?string $status) => str_starts_with((string) $status, 'Your account is ready.')));
        $this->assertGuest();

        $this->post('/login', ['email' => 'new@example.com', 'password' => 'Cadet1997'])->assertRedirect(route('dashboard', absolute: false));
        $this->assertAuthenticated();
    }

    private function register(string $password)
    {
        return $this->post('/register-alumni', [
            'name' => 'New Member',
            'email' => 'new@example.com',
            'password' => $password,
            'password_confirmation' => $password,
        ]);
    }
}
