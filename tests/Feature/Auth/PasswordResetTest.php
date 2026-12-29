<?php

namespace Tests\Feature\Auth;

use App\Http\Responses\PasswordResetLinkFailedResponse;
use App\Http\Responses\PasswordResetLinkSentResponse;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->skipUnlessFortifyHas(Features::resetPasswords());
    }

    public function test_reset_password_link_screen_can_be_rendered()
    {
        $response = $this->get(route('password.request'));

        $response->assertOk();
    }

    public function test_reset_password_link_can_be_requested()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_unknown_email_is_told_no_member_or_admin_was_found(): void
    {
        Notification::fake();

        $this->from(route('password.request'))
            ->post(route('password.email'), ['email' => 'nobody@example.org'])
            ->assertSessionHasErrors(['email' => PasswordResetLinkFailedResponse::NOT_FOUND]);

        Notification::assertNothingSent();
    }

    public function test_message_names_the_member_or_admin_account(): void
    {
        Notification::fake();
        Role::findOrCreate('super_admin', 'web');

        $member = User::factory()->create();
        $admin = User::factory()->create();
        $admin->assignRole('super_admin');

        $this->from(route('password.request'))->post(route('password.email'), ['email' => $member->email])
            ->assertSessionHas('status', PasswordResetLinkSentResponse::messageFor($member));
        $this->from(route('password.request'))->post(route('password.email'), ['email' => $admin->email])
            ->assertSessionHas('status', PasswordResetLinkSentResponse::messageFor($admin));

        $this->assertStringContainsString('Member account', PasswordResetLinkSentResponse::messageFor($member));
        $this->assertStringContainsString('Admin account', PasswordResetLinkSentResponse::messageFor($admin));
        Notification::assertSentTo($member, ResetPassword::class);
        Notification::assertSentTo($admin, ResetPassword::class);
    }

    public function test_reset_password_screen_can_be_rendered()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) {
            $response = $this->get(route('password.reset', $notification->token));

            $response->assertOk();

            return true;
        });
    }

    public function test_password_can_be_reset_with_valid_token()
    {
        Notification::fake();

        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $response = $this->post(route('password.update'), [
                'token' => $notification->token,
                'email' => $user->email,
                'password' => 'Cadet1997',
                'password_confirmation' => 'Cadet1997',
            ]);

            $response
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('login'));

            return true;
        });
    }

    public function test_password_cannot_be_reset_with_invalid_token(): void
    {
        $user = User::factory()->create();

        $response = $this->post(route('password.update'), [
            'token' => 'invalid-token',
            'email' => $user->email,
            'password' => 'Newpassword123',
            'password_confirmation' => 'Newpassword123',
        ]);

        $response->assertSessionHasErrors('email');
    }
}
