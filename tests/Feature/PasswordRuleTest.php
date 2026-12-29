<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Tests\TestCase;

/** Every place a password is set follows the same rule: 8+, a capital, a small letter and a number. */
class PasswordRuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_created_and_edited_accounts_follow_the_rule(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        $member = Member::create([
            'user_id' => User::factory()->create()->id,
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
        ]);
        $this->actingAs($admin);

        foreach (['12345678', 'cadet1997', 'CADET1997', 'CadetCollege', 'Abc123'] as $weak) {
            $this->post('/admin/users', ['password' => $weak])->assertSessionHasErrors('password');
            $this->post('/admin/members', ['password' => $weak])->assertSessionHasErrors('password');
            $this->put("/admin/members/{$member->id}", ['password' => $weak])->assertSessionHasErrors('password');
        }

        $this->post('/admin/users', ['password' => 'Cadet1997'])->assertSessionDoesntHaveErrors('password');
        $this->post('/admin/members', ['password' => 'Cadet1997'])->assertSessionDoesntHaveErrors('password');
        $this->put("/admin/members/{$member->id}", ['password' => 'Cadet1997'])->assertSessionDoesntHaveErrors('password');
        $this->put("/admin/members/{$member->id}", ['password' => ''])->assertSessionDoesntHaveErrors('password');
    }

    public function test_reset_and_change_follow_the_rule(): void
    {
        $user = User::factory()->create();

        $this->post(route('password.update'), [
            'token' => PasswordBroker::createToken($user),
            'email' => $user->email,
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ])->assertSessionHasErrors('password');

        $this->actingAs($user)->put(route('user-password.update'), [
            'current_password' => 'password',
            'password' => 'abcdefgh',
            'password_confirmation' => 'abcdefgh',
        ])->assertSessionHasErrors('password');
    }

    public function test_production_uses_the_same_rule_and_also_refuses_leaked_passwords(): void
    {
        $this->app['env'] = 'production';
        $leaked = strtoupper(sha1('Password1'));
        Http::fake(['api.pwnedpasswords.com/*' => Http::response(substr($leaked, 5).':1000')]);

        $passes = fn (string $password): bool => Validator::make(
            ['password' => $password],
            ['password' => Password::defaults()],
        )->passes();

        $this->assertTrue($passes('Cadet1997'));
        $this->assertFalse($passes('Password1'));
        $this->assertFalse($passes('12345678'));
    }
}
