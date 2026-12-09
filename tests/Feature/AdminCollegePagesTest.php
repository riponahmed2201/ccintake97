<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminCollegePagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->seed(ReferenceDataSeeder::class);
    }

    private function admin(): User
    {
        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('association_admin');

        return $admin;
    }

    public function test_add_page_creates_college_with_logo(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->get('/admin/colleges/create')->assertOk();

        $this->actingAs($admin)->post('/admin/colleges', [
            'name' => 'Test Cadet College',
            'short_name' => 'TCC',
            'logo' => UploadedFile::fake()->image('crest.png', 200, 200),
        ])->assertRedirect('/admin/colleges');

        $college = College::where('name', 'Test Cadet College')->firstOrFail();
        $this->assertNotNull($college->logo_path);
        Storage::disk('public')->assertExists($college->logo_path);
    }

    public function test_edit_page_updates_college(): void
    {
        $admin = $this->admin();
        $college = College::create(['name' => 'Old Name', 'slug' => 'old-name']);

        $this->actingAs($admin)->get("/admin/colleges/{$college->id}/edit")->assertOk();
        $this->actingAs($admin)->put("/admin/colleges/{$college->id}", ['name' => 'New Name'])
            ->assertRedirect('/admin/colleges');

        $this->assertSame('New Name', $college->fresh()->name);
    }
}
