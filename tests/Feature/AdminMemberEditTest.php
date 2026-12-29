<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminMemberEditTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_save_the_college_batch_number(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');

        $user = User::factory()->create(['account_status' => 'active']);
        $member = Member::create([
            'user_id' => $user->id,
            'intake_year' => 1997,
            'membership_status' => 'pending',
            'verification_status' => 'unverified',
        ]);

        $data = [
            'name' => $user->name,
            'email' => $user->email,
            'account_status' => 'active',
            'membership_status' => 'pending',
            'verification_status' => 'unverified',
            'cadet_name' => 'Rahim',
        ];

        $this->actingAs($admin)
            ->put("/admin/members/{$member->id}", [...$data, 'college_batch_no' => '31'])
            ->assertSessionHasNoErrors();
        $this->assertSame('31', $member->profile()->value('college_batch_no'));

        // A request without the field keeps what is stored; an empty one clears it.
        $this->put("/admin/members/{$member->id}", $data);
        $this->assertSame('31', $member->profile()->value('college_batch_no'));

        $this->put("/admin/members/{$member->id}", [...$data, 'college_batch_no' => '']);
        $this->assertNull($member->profile()->value('college_batch_no'));
    }

    public function test_a_members_own_college_stays_selectable_after_it_stops_participating(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        [$own, $other] = College::where('is_participating', true)->take(2)->get();
        College::whereKey([$own->id, $other->id])->update(['is_participating' => false]);

        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        $user = User::factory()->create(['account_status' => 'active']);
        $user->assignRole('regular_member');
        $member = Member::create([
            'user_id' => $user->id,
            'college_id' => $own->id,
            'intake_year' => 1997,
            'membership_status' => 'pending',
            'verification_status' => 'unverified',
        ]);

        foreach ([[$admin, "/admin/members/{$member->id}/edit"], [$user, '/member/profile']] as [$actor, $url]) {
            $ids = collect($this->actingAs($actor)->get($url)->viewData('page')['props']['colleges'])->pluck('id');

            $this->assertContains($own->id, $ids);
            $this->assertNotContains($other->id, $ids);
        }
    }
}
