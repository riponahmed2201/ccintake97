<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\CollegeHouse;
use App\Models\User;
use App\Support\CollegeReferenceData;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CollegeHousePhotoTest extends TestCase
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

    private function house(string $college, string $name): CollegeHouse
    {
        return College::where('short_name', $college)->firstOrFail()->houses()->where('name', $name)->firstOrFail();
    }

    public function test_known_house_pictures_are_seeded_with_credit_where_required(): void
    {
        $rabindra = $this->house('FCC', 'Rabindra');
        $this->assertSame('/images/houses/fcc-rabindra.jpg', $rabindra->image_path);
        $this->assertStringContainsString('CC BY-SA', $rabindra->image_credit);
        $this->assertNotNull($rabindra->image_url);

        $hunayn = $this->house('JCC', 'Hunayn');
        $this->assertNull($hunayn->image_credit);
        $this->assertNotNull($hunayn->image_url);

        $this->assertNull($this->house('CCR', 'Titumir')->image_url);
    }

    public function test_every_bundled_house_picture_file_exists(): void
    {
        foreach (CollegeReferenceData::HOUSE_PHOTOS as $houses) {
            foreach ($houses as [$file]) {
                $this->assertFileExists(public_path(ltrim($file, '/')));
            }
        }
    }

    public function test_public_colleges_page_receives_house_photos(): void
    {
        $this->get('/colleges')->assertInertia(fn (Assert $page) => $page
            ->where('colleges', function ($colleges) {
                $fcc = collect($colleges)->firstWhere('short_name', 'FCC');
                $rabindra = collect($fcc['houses'])->firstWhere('name', 'Rabindra');

                return ! empty($rabindra['image_url']);
            }));
    }

    public function test_admin_can_replace_and_remove_a_house_photo(): void
    {
        $house = $this->house('CCR', 'Titumir');
        $college = $house->college;

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$college->id}/houses/{$house->id}/photo", ['photo' => UploadedFile::fake()->image('h.jpg', 1000, 750)])
            ->assertSessionHasNoErrors();

        $path = $house->fresh()->image_path;
        $this->assertStringStartsWith('college-houses/', $path);
        Storage::disk('public')->assertExists($path);

        $this->actingAs($this->admin)->delete("/admin/colleges/{$college->id}/houses/{$house->id}/photo")->assertSessionHasNoErrors();

        $this->assertNull($house->fresh()->image_path);
        Storage::disk('public')->assertMissing($path);
    }

    public function test_replacing_a_credited_photo_clears_the_old_credit_and_keeps_bundled_files(): void
    {
        $house = $this->house('FCC', 'Rabindra');

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$house->college_id}/houses/{$house->id}/photo", ['photo' => UploadedFile::fake()->image('mine.jpg')])
            ->assertSessionHasNoErrors();

        $this->assertNull($house->fresh()->image_credit);
        $this->assertFileExists(public_path('images/houses/fcc-rabindra.jpg'));
    }

    public function test_a_photo_cannot_be_set_on_another_colleges_house_and_big_files_are_rejected(): void
    {
        $house = $this->house('CCR', 'Titumir');
        $other = College::where('short_name', 'FCC')->firstOrFail();

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$other->id}/houses/{$house->id}/photo", ['photo' => UploadedFile::fake()->image('h.jpg')])
            ->assertNotFound();

        $this->actingAs($this->admin)
            ->post("/admin/colleges/{$house->college_id}/houses/{$house->id}/photo", ['photo' => UploadedFile::fake()->image('big.jpg')->size(6000)])
            ->assertSessionHasErrors(['photo' => 'The picture is larger than 5 MB. Please choose a smaller image.']);
    }

    public function test_editing_a_college_keeps_house_photos_and_removing_a_house_deletes_its_upload(): void
    {
        $ccr = College::where('short_name', 'CCR')->firstOrFail();
        $titumir = $this->house('CCR', 'Titumir');
        $omar = $this->house('CCR', 'Omar Faruque');

        $this->actingAs($this->admin)->post("/admin/colleges/{$ccr->id}/houses/{$titumir->id}/photo", ['photo' => UploadedFile::fake()->image('t.jpg')]);
        $this->actingAs($this->admin)->post("/admin/colleges/{$ccr->id}/houses/{$omar->id}/photo", ['photo' => UploadedFile::fake()->image('o.jpg')]);
        $titumirPath = $titumir->fresh()->image_path;
        $omarPath = $omar->fresh()->image_path;

        // Rename Titumir, reorder, and drop Omar Faruque; Birshrestho Jahangir is untouched.
        $jahangir = $this->house('CCR', 'Birshrestho Jahangir');
        $this->actingAs($this->admin)->put("/admin/colleges/{$ccr->id}", [
            'name' => $ccr->name,
            'short_name' => 'CCR',
            'is_participating' => true,
            'houses' => [
                ['id' => $jahangir->id, 'name' => 'Birshrestho Jahangir', 'color' => 'Green'],
                ['id' => $titumir->id, 'name' => 'Titumir Renamed', 'color' => 'Yellow'],
                ['name' => 'Brand New', 'color' => 'Red'],
            ],
        ])->assertSessionHasNoErrors();

        $titumir->refresh();
        $this->assertSame('Titumir Renamed', $titumir->name);
        $this->assertSame($titumirPath, $titumir->image_path, 'a rename must keep the house photo');
        Storage::disk('public')->assertExists($titumirPath);

        $this->assertDatabaseMissing('college_houses', ['id' => $omar->id]);
        Storage::disk('public')->assertMissing($omarPath);

        $this->assertSame(['Birshrestho Jahangir', 'Titumir Renamed', 'Brand New'], $ccr->houses()->pluck('name')->all());
    }
}
