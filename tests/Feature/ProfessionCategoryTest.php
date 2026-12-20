<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\MemberProfile;
use App\Models\ProfessionCategory;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfessionCategoryTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->syncRoles(['association_admin']);
    }

    private function payload(array $overrides = []): array
    {
        return $overrides + ['name' => 'Aviation', 'show_on_home' => true, 'is_active' => true, 'display_order' => 30];
    }

    private function memberWithProfession(string $name): MemberProfile
    {
        $member = Member::create([
            'user_id' => User::factory()->create()->id,
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
        ]);

        return MemberProfile::create(['member_id' => $member->id, 'job_type' => $name]);
    }

    public function test_master_list_is_seeded_with_the_six_home_page_professions_first(): void
    {
        $this->assertSame([
            'Armed Forces & Defence', 'Medicine & Healthcare', 'Technology & Engineering',
            'Public Service & Diplomacy', 'Banking & Finance', 'Law & Justice',
        ], array_slice(ProfessionCategory::options(), 0, 6));
        $this->assertCount(18, ProfessionCategory::options());
    }

    public function test_admin_can_add_rename_and_delete_and_profiles_follow_a_rename(): void
    {
        $this->actingAs($this->admin)->get('/admin/professions')->assertOk();
        $this->actingAs($this->admin)->post('/admin/professions', $this->payload())->assertSessionHasNoErrors();
        $this->actingAs($this->admin)->post('/admin/professions', $this->payload())->assertSessionHasErrors('name');

        $category = ProfessionCategory::where('name', 'Aviation')->firstOrFail();
        $profile = $this->memberWithProfession('Aviation');

        $this->actingAs($this->admin)
            ->put("/admin/professions/{$category->id}", $this->payload(['name' => 'Civil Aviation']))
            ->assertSessionHasNoErrors();
        $this->assertSame('Civil Aviation', $profile->fresh()->job_type);

        $this->actingAs($this->admin)->delete("/admin/professions/{$category->id}")->assertSessionHas('error');
        $this->assertModelExists($category);

        $profile->update(['job_type' => null]);
        $this->actingAs($this->admin)->delete("/admin/professions/{$category->id}");
        $this->assertModelMissing($category);
    }

    public function test_home_page_shows_member_counts_and_hides_inactive_professions(): void
    {
        $this->memberWithProfession('Law & Justice');
        ProfessionCategory::where('name', 'Banking & Finance')->update(['is_active' => false]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->has('cms.sectors', 5)
            ->where('cms.sectors.0.count', '')
            ->where('cms.sectors.4.title', 'Law & Justice')
            ->where('cms.sectors.4.count', '1'));
    }
}
