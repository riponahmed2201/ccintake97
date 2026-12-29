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

    public function test_a_cadet_number_belongs_to_one_member_within_a_college(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        [$college, $other] = College::where('is_participating', true)->take(2)->get();

        $make = function (array $attributes = []): Member {
            $user = User::factory()->create(['account_status' => 'active']);
            $user->assignRole('regular_member');

            return Member::create([
                'user_id' => $user->id,
                'intake_year' => 1997,
                'membership_status' => 'pending',
                'verification_status' => 'unverified',
                ...$attributes,
            ]);
        };
        $make(['college_id' => $college->id, 'college_cadet_no' => '721']);
        $member = $make();

        $save = fn (int $collegeId) => $this->actingAs($member->user->fresh())->put('/member/profile', [
            'step' => 1, 'name' => 'Second', 'cadet_name' => 'Rahim', 'intake_year' => 1997,
            'college_id' => $collegeId, 'college_cadet_no' => '721',
        ]);

        $save($college->id)->assertSessionHasErrors('college_cadet_no');
        $this->assertNull($member->fresh()->college_cadet_no);

        // The same number in another college is a different cadet, and saving your own again is fine.
        $save($other->id)->assertSessionHasNoErrors();
        $save($other->id)->assertSessionHasNoErrors();

        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        // A clash already on file does not stop the member saving their other details.
        $member->update(['college_id' => $college->id, 'college_cadet_no' => '721']);
        $save($college->id)->assertSessionHasNoErrors();
        $member->update(['college_id' => $other->id]);

        $this->actingAs($admin)->put("/admin/members/{$member->id}", [
            'name' => 'Second', 'email' => $member->user->email, 'account_status' => 'active',
            'membership_status' => 'pending', 'verification_status' => 'unverified', 'cadet_name' => 'Rahim',
            'college_id' => $college->id, 'college_cadet_no' => '721',
        ])->assertSessionHasErrors('college_cadet_no');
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

    public function test_saving_a_member_keeps_their_staff_roles(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        $user = User::factory()->create(['account_status' => 'active']);
        $user->syncRoles(['regular_member', 'content_editor']);
        $member = Member::create([
            'user_id' => $user->id,
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'unverified',
        ]);

        $this->actingAs($admin)->put("/admin/members/{$member->id}", [
            'name' => $user->name, 'email' => $user->email, 'account_status' => 'active',
            'membership_status' => 'approved', 'verification_status' => 'verified', 'cadet_name' => 'Rahim',
        ])->assertSessionHasNoErrors();

        $this->assertEqualsCanonicalizing(['content_editor', 'verified_member'], $user->fresh()->getRoleNames()->all());
    }

    public function test_a_member_can_be_deleted_and_restored(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        $user = User::factory()->create(['account_status' => 'active']);
        $user->assignRole('regular_member');
        $member = Member::create([
            'user_id' => $user->id,
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
        ]);
        $member->applications()->create(['application_no' => 'T-1', 'status' => 'submitted', 'submitted_at' => now(), 'declared_college_id' => College::value('id'), 'declared_cadet_no' => '1']);

        $manager = User::factory()->create(['account_status' => 'active']);
        $manager->assignRole('membership_manager');
        $this->actingAs($manager)->delete("/admin/members/{$member->id}")->assertForbidden();

        $this->actingAs($admin)->delete("/admin/members/{$member->id}")->assertSessionHas('success');
        $this->assertSoftDeleted($member);
        $this->assertSame('archived', $user->fresh()->account_status);

        foreach (['/admin/members', '/admin/members?deleted=1', '/admin/applications', '/admin/dashboard'] as $url) {
            $this->get($url)->assertOk();
        }
        $this->post("/admin/users/{$user->id}/toggle-status")->assertSessionHas('error');

        $this->post("/admin/members/{$member->id}/restore")->assertSessionHas('success');
        $this->assertNotSoftDeleted($member);
        $this->assertSame('active', $user->fresh()->account_status);
    }
}
