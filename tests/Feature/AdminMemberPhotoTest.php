<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminMemberPhotoTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Member $member;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('public');

        $this->admin = User::factory()->create(['account_status' => 'active']);
        $this->admin->assignRole('super_admin');

        $this->member = Member::create([
            'user_id' => User::factory()->create(['account_status' => 'active'])->id,
            'college_id' => College::where('short_name', 'FCC')->value('id'),
            'college_cadet_no' => '1001',
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
        ]);
    }

    public function test_admin_can_set_replace_and_remove_a_members_photo(): void
    {
        $this->actingAs($this->admin)
            ->post("/admin/members/{$this->member->id}/photo", ['photo' => UploadedFile::fake()->image('a.jpg', 400, 400)])
            ->assertSessionHasNoErrors();

        $first = $this->member->user->fresh()->avatar_path;
        $this->assertNotNull($first);
        Storage::disk('public')->assertExists($first);

        $this->actingAs($this->admin)
            ->post("/admin/members/{$this->member->id}/photo", ['photo' => UploadedFile::fake()->image('b.jpg', 400, 400)]);

        $second = $this->member->user->fresh()->avatar_path;
        $this->assertNotSame($first, $second);
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->actingAs($this->admin)->delete("/admin/members/{$this->member->id}/photo");

        $this->assertNull($this->member->user->fresh()->avatar_path);
        Storage::disk('public')->assertMissing($second);
    }

    public function test_oversized_or_non_image_files_are_rejected_with_a_clear_message(): void
    {
        $this->actingAs($this->admin)
            ->post("/admin/members/{$this->member->id}/photo", ['photo' => UploadedFile::fake()->image('big.jpg')->size(6000)])
            ->assertSessionHasErrors(['photo' => 'The photo is larger than 5 MB. Please choose a smaller image.']);

        $this->actingAs($this->admin)
            ->post("/admin/members/{$this->member->id}/photo", ['photo' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')])
            ->assertSessionHasErrors('photo');

        $this->assertNull($this->member->user->fresh()->avatar_path);
    }

    public function test_an_ordinary_member_cannot_change_another_members_photo(): void
    {
        $other = User::factory()->create(['account_status' => 'active']);

        $this->actingAs($other)
            ->post("/admin/members/{$this->member->id}/photo", ['photo' => UploadedFile::fake()->image('a.jpg')])
            ->assertForbidden();

        $this->assertNull($this->member->user->fresh()->avatar_path);
    }
}
