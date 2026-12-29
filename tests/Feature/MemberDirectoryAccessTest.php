<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use App\Models\MemberProfile;
use App\Models\SystemSetting;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MemberDirectoryAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
    }

    private function makeMember(string $name, array $overrides = [], array $privacy = []): Member
    {
        $user = User::factory()->create(['name' => $name, 'phone' => '+8801711000111']);
        $member = Member::create(array_merge([
            'user_id' => $user->id,
            'college_id' => College::where('short_name', 'FCC')->value('id'),
            'college_cadet_no' => (string) random_int(1000, 9999),
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
            'verified_at' => now(),
        ], $overrides));
        MemberProfile::create(['member_id' => $member->id, 'cadet_name' => 'Cadet', 'country_code' => 'BD', 'city' => 'Dhaka']);
        foreach ($privacy as $key => $visibility) {
            MemberPrivacySetting::create(['member_id' => $member->id, 'field_key' => $key, 'visibility' => $visibility]);
        }

        return $member;
    }

    public function test_homepage_has_no_directory_data(): void
    {
        $this->makeMember('Visible Verified');

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->missing('directoryPreview'));
    }

    public function test_guests_are_sent_to_login_for_any_directory_url(): void
    {
        $member = $this->makeMember('Visible Verified');

        $this->get('/directory')->assertRedirect('/login');
        $this->get("/directory/{$member->id}")->assertRedirect('/login');
        $this->get('/member/directory')->assertRedirect('/login');
        $this->get("/member/directory/{$member->id}")->assertRedirect('/login');
    }

    public function test_unverified_member_cannot_view_directory_or_profiles(): void
    {
        $target = $this->makeMember('Target');
        $viewer = $this->makeMember('Pending', ['membership_status' => 'pending', 'verification_status' => 'unverified']);

        $this->actingAs($viewer->user)->get('/member/directory')->assertForbidden();
        $this->actingAs($viewer->user)->get("/member/directory/{$target->id}")->assertForbidden();
    }

    public function test_verified_member_sees_directory_but_not_private_contact_details(): void
    {
        $target = $this->makeMember('Private Pat', [], ['phone' => 'private', 'email' => 'connections']);
        $viewer = $this->makeMember('Verified Viewer');

        $this->actingAs($viewer->user)->get("/member/directory/{$target->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->missing('member.user.phone')
                ->missing('member.user.email'));
    }

    public function test_directory_hides_non_approved_members(): void
    {
        $suspended = $this->makeMember('Suspended', ['membership_status' => 'suspended']);
        $viewer = $this->makeMember('Verified Viewer');

        $this->actingAs($viewer->user)->get("/member/directory/{$suspended->id}")->assertNotFound();
    }

    public function test_registration_can_be_closed_from_settings(): void
    {
        SystemSetting::set('registration_open', 'false', 'system');

        $this->post('/register-alumni', [
            'name' => 'Late Joiner',
            'email' => 'late@example.com',
            'password' => 'SecurePass97!',
            'password_confirmation' => 'SecurePass97!',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseMissing('users', ['email' => 'late@example.com']);
    }
}
