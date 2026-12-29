<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\UserManual;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class UserManualTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_read_the_member_guide_without_the_admin_chapters(): void
    {
        $this->get('/user-manual')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('user-manual')
                ->where('sections', fn ($sections) => collect($sections)->pluck('id')->contains('registration')
                    && collect($sections)->pluck('group')->doesntContain('Admin Panel')));

        $this->get('/user-manual/shots/admin-members.jpg')->assertNotFound();
    }

    public function test_admins_also_get_the_admin_chapters(): void
    {
        $this->seed(DatabaseSeeder::class);
        $admin = User::factory()->create();
        $admin->assignRole('super_admin');

        $this->actingAs($admin)
            ->get('/user-manual')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('sections', fn ($sections) => collect($sections)->pluck('id')->contains('admin-members')));
    }

    public function test_every_screenshot_named_in_the_manual_exists(): void
    {
        foreach (UserManual::sections() as $section) {
            foreach ($section['blocks'] as $block) {
                if (isset($block['shot'])) {
                    $this->assertFileExists(resource_path('manual/shots/'.$block['shot']['file']));
                }
            }
        }
    }
}
