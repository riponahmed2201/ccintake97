<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\GalleryItem;
use App\Models\StoryPhoto;
use App\Models\User;
use Database\Seeders\GallerySampleSeeder;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CollegeGalleryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
        Storage::fake('public');
    }

    private function collegeAdmin(?College $college): User
    {
        $user = User::factory()->create(['managed_college_id' => $college?->id]);
        $user->assignRole('college_admin');

        return $user;
    }

    private function superAdmin(): User
    {
        $user = User::factory()->create();
        $user->assignRole('super_admin');

        return $user;
    }

    private function college(string $shortName): College
    {
        return College::where('short_name', $shortName)->firstOrFail();
    }

    private function photo(College $college): GalleryItem
    {
        return GalleryItem::create([
            'college_id' => $college->id,
            'title' => 'Photo',
            'category' => 'campus_life',
            'image_path' => '/images/campus/hero-fcc.jpg',
            'display_order' => 1,
            'is_active' => true,
        ]);
    }

    private function upload(array $extra = []): array
    {
        return [
            'title' => 'Parade ground',
            'category' => 'campus_life',
            'display_order' => 1,
            'is_active' => 1,
            'image' => UploadedFile::fake()->image('a.jpg'),
            ...$extra,
        ];
    }

    public function test_college_admin_upload_always_goes_to_their_own_college(): void
    {
        $fcc = $this->college('FCC');
        $mcc = $this->college('MCC');

        $this->actingAs($this->collegeAdmin($fcc))
            ->post('/admin/gallery', $this->upload(['college_id' => $mcc->id, 'place_label' => 'MCC']))
            ->assertSessionHasNoErrors();

        $item = GalleryItem::sole();
        $this->assertSame($fcc->id, $item->college_id);
        $this->assertSame('FCC', $item->place_label);
    }

    public function test_college_admin_sees_and_changes_only_their_own_photos(): void
    {
        $fcc = $this->college('FCC');
        $mine = $this->photo($fcc);
        $other = $this->photo($this->college('MCC'));
        $this->actingAs($this->collegeAdmin($fcc));

        $this->get('/admin/gallery?college='.$other->college_id)
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->has('items.data', 1)
                ->where('items.data.0.id', $mine->id)
                ->has('colleges', 1));

        $this->post("/admin/gallery/{$other->id}", $this->upload())->assertNotFound();
        $this->delete("/admin/gallery/{$other->id}")->assertNotFound();
        $this->assertModelExists($other);
    }

    public function test_a_college_can_have_at_most_ten_photos(): void
    {
        $fcc = $this->college('FCC');
        foreach (range(1, GalleryItem::MAX_PER_COLLEGE) as $i) {
            $this->photo($fcc);
        }

        $this->actingAs($this->collegeAdmin($fcc))
            ->post('/admin/gallery', $this->upload())
            ->assertSessionHasErrors('college_id');

        $this->actingAs($this->superAdmin())
            ->post('/admin/gallery', $this->upload(['college_id' => $fcc->id]))
            ->assertSessionHasErrors('college_id');

        $first = GalleryItem::firstOrFail();
        $this->post("/admin/gallery/{$first->id}", $this->upload(['college_id' => $fcc->id]))
            ->assertSessionHasNoErrors();

        $this->assertSame(10, GalleryItem::where('college_id', $fcc->id)->count());
    }

    public function test_college_admin_cannot_open_the_rest_of_the_admin_panel(): void
    {
        $this->actingAs($this->collegeAdmin($this->college('FCC')));

        foreach (['/admin/dashboard', '/admin/users', '/admin/members', '/admin/settings'] as $url) {
            $this->get($url)->assertForbidden();
        }

        $this->get('/dashboard')->assertRedirect('/admin/gallery');
    }

    public function test_college_admin_without_a_college_is_refused(): void
    {
        $this->actingAs($this->collegeAdmin(null))->get('/admin/gallery')->assertForbidden();
    }

    public function test_college_must_be_chosen_when_making_a_college_admin(): void
    {
        $user = User::factory()->create();
        $this->actingAs($this->superAdmin());

        $this->post("/admin/users/{$user->id}/roles", ['roles' => ['college_admin']])
            ->assertSessionHasErrors('managed_college_id');

        $fcc = $this->college('FCC');
        $this->post("/admin/users/{$user->id}/roles", ['roles' => ['college_admin'], 'managed_college_id' => $fcc->id])
            ->assertSessionHasNoErrors();
        $this->assertSame($fcc->id, (int) $user->fresh()->managed_college_id);

        $this->post("/admin/users/{$user->id}/roles", ['roles' => ['verified_member']]);
        $this->assertNull($user->fresh()->managed_college_id);
    }

    public function test_story_photos_follow_the_same_college_rules(): void
    {
        $fcc = $this->college('FCC');
        $mcc = $this->college('MCC');
        StoryPhoto::query()->delete();
        $other = StoryPhoto::create(['college_id' => $mcc->id, 'title' => 'MCC', 'image_path' => '/images/story/x.jpg', 'display_order' => 1]);
        $this->actingAs($this->collegeAdmin($fcc));

        foreach (range(1, StoryPhoto::MAX_PER_COLLEGE) as $i) {
            $this->post('/admin/story-photos', $this->upload(['college_id' => $mcc->id]))->assertSessionHasNoErrors();
        }
        $this->post('/admin/story-photos', $this->upload())->assertSessionHasErrors('college_id');

        $this->assertSame(10, StoryPhoto::where('college_id', $fcc->id)->where('place_label', 'FCC')->count());
        $this->get('/admin/story-photos')->assertInertia(fn ($page) => $page->has('photos', 10)->has('colleges', 1));
        $this->post("/admin/story-photos/{$other->id}", $this->upload())->assertNotFound();
        $this->delete("/admin/story-photos/{$other->id}")->assertNotFound();
    }

    public function test_sample_seeder_adds_one_photo_per_participating_college_once(): void
    {
        $this->seed(GallerySampleSeeder::class);
        $this->seed(GallerySampleSeeder::class);

        $this->assertSame(College::where('is_participating', true)->count(), GalleryItem::count());
    }
}
