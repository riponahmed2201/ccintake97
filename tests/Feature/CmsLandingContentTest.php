<?php

namespace Tests\Feature;

use App\Models\SystemSetting;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CmsLandingContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
    }

    private function admin(): User
    {
        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('association_admin');

        return $admin;
    }

    private function items(int $n, array $row): array
    {
        return array_fill(0, $n, $row);
    }

    public function test_sectors_welfare_and_visibility_reach_the_landing_page(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/cms/sections/config', [
            'section' => 'sectors',
            'items' => $this->items(6, ['title' => 'Aviation', 'count' => '12', 'unit' => 'Pilots', 'description' => 'Fly.', 'highlight' => 'BAF']),
        ])->assertSessionHasNoErrors();

        $this->actingAs($admin)->post('/admin/cms/sections/config', [
            'section' => 'welfare',
            'items' => $this->items(4, ['figure' => '৳50M+', 'label' => 'Raised', 'title' => 'Trust', 'description' => 'Help.']),
        ])->assertSessionHasNoErrors();

        $this->actingAs($admin)->post('/admin/cms/sections/config', ['section' => 'visibility', 'reunion' => true, 'committee' => false])
            ->assertSessionHasNoErrors();

        auth()->logout();
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('cms.sectors.0.title', 'Aviation')
            ->where('cms.welfare.3.figure', '৳50M+')
            ->where('cms.visibility.reunion', true)
            ->where('cms.visibility.committee', false));
    }

    public function test_defaults_when_nothing_saved_and_validation_rejects_wrong_counts(): void
    {
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('cms.sectors', null)
            ->where('cms.welfare', null)
            ->where('cms.visibility.reunion', false));

        $this->actingAs($this->admin())->post('/admin/cms/sections/config', [
            'section' => 'sectors',
            'items' => $this->items(3, ['title' => 'x', 'count' => '1', 'unit' => 'u', 'description' => 'd']),
        ])->assertSessionHasErrors('items');
    }

    public function test_footer_settings_are_shared_with_every_page(): void
    {
        SystemSetting::set('cms_footer_description', 'Our custom footer.', 'cms');
        SystemSetting::set('cms_footer_facebook_url', 'https://facebook.com/ccintake97', 'cms');

        $this->get('/login')->assertInertia(fn (Assert $page) => $page
            ->where('siteFooter.description', 'Our custom footer.')
            ->where('siteFooter.facebook_url', 'https://facebook.com/ccintake97')
            ->where('siteFooter.youtube_url', null));
    }

    public function test_about_and_reunion_values_reach_the_landing_page(): void
    {
        SystemSetting::set('cms_about_title', 'Bound by a *shared* past', 'cms');
        SystemSetting::set('cms_reunion_venue', 'Dhaka Club', 'cms');

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('cms.aboutConfig.title', 'Bound by a *shared* past')
            ->where('cms.reunionConfig.venue', 'Dhaka Club'));
    }

    public function test_members_cannot_edit_landing_content(): void
    {
        $member = User::factory()->create(['account_status' => 'active']);
        $member->assignRole('regular_member');

        $this->actingAs($member)->post('/admin/cms/sections/config', ['section' => 'visibility', 'reunion' => true, 'committee' => true])
            ->assertForbidden();
    }
}
