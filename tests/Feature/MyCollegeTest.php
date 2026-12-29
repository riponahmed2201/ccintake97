<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MyCollegeTest extends TestCase
{
    use RefreshDatabase;

    private function member(int $collegeId, string $cadetNo, string $verification = 'verified'): Member
    {
        $user = User::factory()->create(['account_status' => 'active', 'phone' => '01700000000']);
        $user->assignRole('regular_member');
        $member = Member::create([
            'user_id' => $user->id,
            'college_id' => $collegeId,
            'college_cadet_no' => $cadetNo,
            'intake_year' => 1997,
            'membership_status' => $verification === 'verified' ? 'approved' : 'pending',
            'verification_status' => $verification,
        ]);
        $member->profile()->create(['cadet_name' => 'Cadet '.$cadetNo]);

        return $member;
    }

    public function test_it_lists_only_verified_members_of_the_viewers_college(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        [$mine, $other] = College::where('is_participating', true)->take(2)->pluck('id');

        $viewer = $this->member($mine, '1');
        $mate = $this->member($mine, '2');
        $mate->privacySettings()->create(['field_key' => 'photo', 'visibility' => 'private']);
        $mate->user->update(['avatar_path' => 'avatars/x.jpg']);
        $this->member($mine, '3', 'unverified');
        $this->member($other, '4');

        $props = $this->actingAs($viewer->user)->get('/member/my-college')->assertOk()->viewData('page')['props'];

        $this->assertSame([$viewer->id, $mate->id], array_column($props['members']['data'], 'id'));
        $this->assertNull($props['members']['data'][1]['avatar_path']);
        $this->assertArrayNotHasKey('phone', $props['members']['data'][1]);
    }

    public function test_an_unverified_member_sees_the_college_but_no_member_list(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $college = College::where('is_participating', true)->value('id');
        $viewer = $this->member($college, '1', 'unverified');
        $this->member($college, '2');

        $props = $this->actingAs($viewer->user)->get('/member/my-college')->assertOk()->viewData('page')['props'];

        $this->assertSame($college, $props['college']['id']);
        $this->assertNull($props['members']);
    }
}
