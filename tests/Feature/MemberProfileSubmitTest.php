<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\MemberProfile;
use App\Models\MembershipApplication;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** A profile reaches the Admin only when the member submits it from the preview step. */
class MemberProfileSubmitTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Member $member;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);

        $this->user = User::factory()->create(['account_status' => 'active', 'phone' => null]);
        $this->user->assignRole('regular_member');
        $this->member = Member::create([
            'user_id' => $this->user->id,
            'intake_year' => 1997,
            'membership_status' => 'pending',
            'verification_status' => 'unverified',
        ]);
        MemberProfile::create(['member_id' => $this->member->id, 'country_code' => 'BD']);
    }

    private function fillEssentials(): void
    {
        $this->user->update(['phone' => '+8801711000097']);
        $this->member->update(['college_id' => College::where('short_name', 'FCC')->value('id'), 'college_cadet_no' => '721']);
        $this->member->profile->update(['cadet_name' => 'Newton']);
    }

    private function send()
    {
        return $this->actingAs($this->user->fresh())->post('/member/profile/submit');
    }

    public function test_saving_the_profile_alone_sends_nothing_to_the_admin(): void
    {
        $this->actingAs($this->user)->put('/member/profile', [
            'name' => 'New Member', 'phone' => '+8801711000097', 'cadet_name' => 'Newton', 'intake_year' => 1997,
            'college_id' => College::where('short_name', 'FCC')->value('id'), 'college_cadet_no' => '721',
        ])->assertSessionHasNoErrors();

        $this->assertSame(0, MembershipApplication::count());
    }

    public function test_submit_needs_the_essential_details(): void
    {
        $this->send()->assertSessionHasErrors('submit');

        $this->assertSame(0, MembershipApplication::count());
    }

    public function test_submit_creates_one_application_however_often_it_is_pressed(): void
    {
        $this->fillEssentials();

        $this->send()->assertSessionHas('success');
        $this->send()->assertSessionHas('info');

        $this->assertSame(1, MembershipApplication::where('status', 'submitted')->count());
    }

    public function test_an_application_sent_back_is_reopened_and_a_rejected_one_can_be_redone(): void
    {
        $this->fillEssentials();
        $this->send();
        $application = MembershipApplication::sole();

        $application->update(['status' => 'info_required']);
        $this->send()->assertSessionHas('success');
        $this->assertSame('submitted', $application->fresh()->status);
        $this->assertSame(1, MembershipApplication::count());

        $application->update(['status' => 'rejected']);
        $this->member->update(['membership_status' => 'rejected']);
        $this->send()->assertSessionHas('success');
        $this->assertSame(2, MembershipApplication::count());
        $this->assertSame('pending', $this->member->fresh()->membership_status);
    }
}
