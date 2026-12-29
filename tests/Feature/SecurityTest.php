<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Csv;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
    }

    private function userWithRole(string $role): User
    {
        $user = User::factory()->create();
        $user->assignRole($role);

        return $user;
    }

    public function test_limited_staff_cannot_reach_pages_outside_their_permissions(): void
    {
        $editor = $this->userWithRole('content_editor');

        $this->actingAs($editor)->get('/admin/articles')->assertOk();

        foreach (['/admin/users', '/admin/roles', '/admin/settings', '/admin/members', '/admin/gallery', '/admin/audit-logs'] as $url) {
            $this->actingAs($editor)->get($url)->assertForbidden();
        }

        $this->actingAs($editor)
            ->post("/admin/users/{$editor->id}/roles", ['roles' => ['super_admin']])
            ->assertForbidden();
        $this->assertFalse($editor->fresh()->hasRole('super_admin'));
    }

    public function test_association_admin_cannot_become_or_touch_a_super_admin(): void
    {
        $admin = $this->userWithRole('association_admin');
        $super = $this->userWithRole('super_admin');

        $this->actingAs($admin)->get('/admin/users')->assertOk();
        $this->actingAs($admin)
            ->post("/admin/users/{$admin->id}/roles", ['roles' => ['super_admin']])
            ->assertForbidden();
        $this->actingAs($admin)->post("/admin/users/{$super->id}/toggle-status")->assertForbidden();
        $this->actingAs($admin)
            ->post('/admin/roles', ['name' => 'Sneaky', 'permissions' => ['roles.manage']])
            ->assertForbidden();

        $this->assertSame('active', $super->fresh()->account_status);
    }

    public function test_suspended_accounts_are_signed_out(): void
    {
        $user = User::factory()->create(['account_status' => 'suspended']);

        $this->actingAs($user)->get('/member/dashboard')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_members_cannot_bookmark_private_records(): void
    {
        $user = $this->userWithRole('super_admin');
        $user->member()->create(['intake_year' => 1997]);

        $this->actingAs($user)->from('/member/favorites')
            ->post('/member/favorites/toggle', ['favoritable_type' => User::class, 'favoritable_id' => $user->id])
            ->assertSessionMissing('success');

        $this->assertDatabaseCount('member_favorites', 0);
    }

    public function test_responses_carry_security_headers(): void
    {
        $this->get('/')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN');
    }

    public function test_csv_values_cannot_start_a_formula(): void
    {
        $this->assertSame(["'=1+1", 'Karim', 5], Csv::safe(['=1+1', 'Karim', 5]));
    }
}
