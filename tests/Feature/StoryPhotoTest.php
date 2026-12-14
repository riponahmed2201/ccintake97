<?php

namespace Tests\Feature;

use App\Models\StoryPhoto;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StoryPhotoTest extends TestCase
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

    public function test_cadet_photos_are_seeded_and_every_bundled_file_exists(): void
    {
        $this->assertSame(10, StoryPhoto::count());

        foreach (StoryPhoto::all() as $photo) {
            $this->assertTrue($photo->fileExists(), "{$photo->image_path} is missing");
            $this->assertNotNull($photo->width);
        }
    }

    public function test_home_and_about_receive_the_active_photos_in_order(): void
    {
        StoryPhoto::query()->update(['is_active' => false]);
        StoryPhoto::where('title', 'On parade')->where('place_label', 'CCR')->update(['is_active' => true, 'display_order' => 1]);
        StoryPhoto::where('title', 'In the classroom')->update(['is_active' => true, 'display_order' => 2]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->has('cms.storyPhotos', 2)
            ->where('cms.storyPhotos.0.title', 'On parade')
            ->where('cms.storyPhotos.1.title', 'In the classroom'));

        $this->get('/about')->assertInertia(fn (Assert $page) => $page->has('storyPhotos', 2));
    }

    public function test_a_photo_whose_file_is_missing_is_left_out_of_the_public_site(): void
    {
        StoryPhoto::query()->update(['is_active' => false]);
        StoryPhoto::create(['title' => 'Gone', 'image_path' => 'story-photos/gone.jpg', 'display_order' => 1]);

        $this->get('/about')->assertInertia(fn (Assert $page) => $page->has('storyPhotos', 0));
    }

    public function test_admin_can_add_edit_hide_and_delete_a_photo(): void
    {
        $this->actingAs($this->admin)->get('/admin/story-photos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('admin/story-photos/index')->has('photos', 10));

        $this->actingAs($this->admin)->post('/admin/story-photos', [
            'title' => 'Prep hour',
            'place_label' => 'FCC',
            'display_order' => 11,
            'is_active' => '1',
            'image' => UploadedFile::fake()->image('prep.jpg', 1200, 800),
        ])->assertSessionHasNoErrors();

        $photo = StoryPhoto::where('title', 'Prep hour')->firstOrFail();
        $this->assertStringStartsWith('story-photos/', $photo->image_path);
        $this->assertSame([1200, 800], [$photo->width, $photo->height]);
        Storage::disk('public')->assertExists($photo->image_path);

        $this->actingAs($this->admin)->post("/admin/story-photos/{$photo->id}", [
            'title' => 'Prep hour, 1998',
            'display_order' => 1,
            'is_active' => '0',
        ])->assertSessionHasNoErrors();

        $photo->refresh();
        $this->assertSame('Prep hour, 1998', $photo->title);
        $this->assertFalse($photo->is_active);
        $this->assertNull($photo->place_label);

        $stored = $photo->image_path;
        $this->actingAs($this->admin)->delete("/admin/story-photos/{$photo->id}")->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('story_photos', ['id' => $photo->id]);
        Storage::disk('public')->assertMissing($stored);
    }

    public function test_deleting_a_bundled_photo_never_deletes_the_bundled_file(): void
    {
        $photo = StoryPhoto::firstOrFail();
        $file = public_path(ltrim($photo->image_path, '/'));

        $this->actingAs($this->admin)->delete("/admin/story-photos/{$photo->id}")->assertSessionHasNoErrors();

        $this->assertFileExists($file);
    }

    public function test_oversized_and_non_image_uploads_are_rejected(): void
    {
        $this->actingAs($this->admin)->post('/admin/story-photos', [
            'title' => 'Too big', 'display_order' => 1,
            'image' => UploadedFile::fake()->image('big.jpg')->size(6000),
        ])->assertSessionHasErrors(['image' => 'The picture is larger than 5 MB. Please choose a smaller image.']);

        $this->actingAs($this->admin)->post('/admin/story-photos', [
            'title' => 'Not an image', 'display_order' => 1,
            'image' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
        ])->assertSessionHasErrors('image');

        $this->assertDatabaseMissing('story_photos', ['title' => 'Too big']);
    }

    public function test_only_admins_can_manage_story_photos(): void
    {
        $this->get('/admin/story-photos')->assertRedirect('/login');

        $member = User::factory()->create(['account_status' => 'active']);
        $this->actingAs($member)->get('/admin/story-photos')->assertForbidden();
    }
}
