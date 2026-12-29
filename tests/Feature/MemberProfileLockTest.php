<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\MemberProfile;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** The member portal stays closed until the essential profile details are filled in. */
class MemberProfileLockTest extends TestCase
{
    use RefreshDatabase;

    private const LOCKED = [
        '/member/id-card', '/member/directory', '/member/connections', '/member/events', '/member/articles',
        '/member/gallery', '/member/businesses', '/member/mentorship', '/member/notifications', '/member/favorites',
    ];

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);

        $this->user = User::factory()->create(['account_status' => 'active', 'phone' => null]);
        $this->user->assignRole('regular_member');
        $member = Member::create([
            'user_id' => $this->user->id,
            'intake_year' => 1997,
            'membership_status' => 'pending',
            'verification_status' => 'unverified',
        ]);
        MemberProfile::create(['member_id' => $member->id, 'country_code' => 'BD']);
    }

    public function test_every_other_menu_page_sends_an_incomplete_member_to_the_profile(): void
    {
        foreach (self::LOCKED as $url) {
            $this->actingAs($this->user)->get($url)
                ->assertRedirect('/member/profile')
                ->assertSessionHas('warning');
        }

        $this->actingAs($this->user)->post('/member/businesses')->assertRedirect('/member/profile');
    }

    public function test_dashboard_profile_and_help_stay_open_and_list_what_is_missing(): void
    {
        foreach (['/member/dashboard', '/member/profile', '/member/tickets'] as $url) {
            $this->actingAs($this->user)->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.missing_profile_details', ['Mobile number', 'College', 'Cadet name', 'Cadet number']));
        }
    }

    public function test_saving_the_two_required_steps_unlocks_the_menu(): void
    {
        $this->actingAs($this->user)->put('/member/profile', [
            'step' => 0, 'name' => 'New Member', 'phone' => '+8801711000097',
        ])->assertSessionHasNoErrors();
        $this->actingAs($this->user->fresh())->get('/member/events')->assertRedirect('/member/profile');

        $this->actingAs($this->user->fresh())->put('/member/profile', [
            'step' => 1, 'name' => 'New Member', 'intake_year' => 1997, 'college_cadet_no' => '721', 'cadet_name' => 'Newton', 'college_batch_no' => '32',
            'college_id' => College::where('short_name', 'FCC')->value('id'),
        ])->assertSessionHasNoErrors();
        $this->actingAs($this->user->fresh())->get('/member/events')->assertOk();
        $this->assertSame('32', $this->user->member->profile->fresh()->college_batch_no);
    }

    public function test_approved_members_and_staff_are_never_locked_out(): void
    {
        $this->user->member->update(['membership_status' => 'approved']);
        $this->actingAs($this->user->fresh())->get('/member/events')->assertOk();

        $this->user->member->update(['membership_status' => 'pending']);
        $this->user->assignRole('super_admin');
        $this->actingAs($this->user->fresh())->get('/member/events')->assertOk();
    }
}
