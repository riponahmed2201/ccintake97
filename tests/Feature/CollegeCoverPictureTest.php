<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CollegeCoverPictureTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('public');
        $this->admin = User::factory()->create(['account_status' => 'active']);
        $this->admin->assignRole('super_admin');
    }

    public function test_every_college_starts_with_a_main_picture_the_admin_can_see(): void
    {
        $ccr = College::where('short_name', 'CCR')->firstOrFail();

        $this->assertSame('/images/colleges/ccr-card.jpg', $ccr->cover_image_path);
        $this->assertNotNull($ccr->cover_image_url);

        $this->actingAs($this->admin)->get("/admin/colleges/{$ccr->id}/edit")
            ->assertInertia(fn (Assert $page) => $page->where('college.cover_image_url', $ccr->cover_image_url));
    }

    public function test_admin_can_replace_and_remove_the_main_picture(): void
    {
        $fcc = College::where('short_name', 'FCC')->firstOrFail();

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$fcc->id}/cover", ['cover' => UploadedFile::fake()->image('gate.jpg', 1600, 900)])
            ->assertSessionHasNoErrors();

        $path = $fcc->fresh()->cover_image_path;
        $this->assertStringStartsWith('college-covers/', $path);
        Storage::disk('public')->assertExists($path);

        // The public site receives the uploaded picture.
        $this->get('/colleges')->assertInertia(fn (Assert $page) => $page
            ->where('colleges', fn ($colleges) => collect($colleges)->firstWhere('short_name', 'FCC')['cover_image_url'] === "/storage/{$path}"));

        $this->actingAs($this->admin)->delete("/admin/colleges/{$fcc->id}/cover")->assertSessionHasNoErrors();

        $this->assertNull($fcc->fresh()->cover_image_path);
        Storage::disk('public')->assertMissing($path);
    }

    public function test_replacing_never_deletes_a_bundled_picture_and_oversized_files_are_rejected(): void
    {
        $mcc = College::where('short_name', 'MCC')->firstOrFail();

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$mcc->id}/cover", ['cover' => UploadedFile::fake()->image('big.jpg')->size(6000)])
            ->assertSessionHasErrors(['cover' => 'The picture is larger than 5 MB. Please choose a smaller image.']);
        $this->assertSame('/images/colleges/mcc-card.jpg', $mcc->fresh()->cover_image_path);

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$mcc->id}/cover", ['cover' => UploadedFile::fake()->image('ok.jpg')])
            ->assertSessionHasNoErrors();

        $this->assertFileExists(public_path('images/colleges/mcc-card.jpg'));
    }

    public function test_a_missing_upload_falls_back_instead_of_a_broken_url(): void
    {
        $scc = College::where('short_name', 'SCC')->firstOrFail();
        $scc->update(['cover_image_path' => 'college-covers/gone.jpg']);

        $this->assertNull($scc->fresh()->cover_image_url);
    }
}
