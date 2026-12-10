<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\Member;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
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

    public function test_unused_college_can_be_deleted_with_its_logo(): void
    {
        $admin = $this->admin();
        $college = College::create(['name' => 'Temp College', 'slug' => 'temp-college', 'logo_path' => 'college-logos/temp.png']);
        $college->houses()->create(['name' => 'Alpha', 'display_order' => 1]);
        Storage::disk('public')->put('college-logos/temp.png', 'x');

        $this->actingAs($admin)->delete("/admin/colleges/{$college->id}")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('colleges', ['id' => $college->id]);
        $this->assertDatabaseMissing('college_houses', ['college_id' => $college->id]);
        Storage::disk('public')->assertMissing('college-logos/temp.png');
    }

    public function test_college_with_members_cannot_be_deleted(): void
    {
        $admin = $this->admin();
        $college = College::where('short_name', 'FCC')->firstOrFail();
        $member = Member::create([
            'user_id' => User::factory()->create()->id,
            'college_id' => $college->id,
            'college_cadet_no' => '1234',
            'intake_year' => 1997,
            'membership_status' => 'approved',
            'verification_status' => 'verified',
            'verified_at' => now(),
        ]);

        $this->actingAs($admin)->delete("/admin/colleges/{$college->id}")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertDatabaseHas('colleges', ['id' => $college->id]);
        $this->assertNotNull($member->fresh());
    }

    public function test_index_search_status_and_per_page_filters(): void
    {
        $admin = $this->admin();
        College::where('short_name', 'FCC')->update(['is_participating' => false]);

        $this->actingAs($admin)->get('/admin/colleges?search=Faujdarhat')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.total', 1)->where('colleges.data.0.short_name', 'FCC'));

        $this->actingAs($admin)->get('/admin/colleges?search=MCC')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.data.0.short_name', 'MCC'));

        $this->actingAs($admin)->get('/admin/colleges?status=inactive')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.total', College::where('is_participating', false)->count()));

        $this->actingAs($admin)->get('/admin/colleges?status=participating&per_page=100')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.total', College::where('is_participating', true)->count()));

        $this->actingAs($admin)->get('/admin/colleges?per_page=25')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.per_page', 25));

        $this->actingAs($admin)->get('/admin/colleges?search=zzzz-nothing')
            ->assertInertia(fn (Assert $page) => $page->where('colleges.total', 0));
    }

    public function test_new_college_goes_last_and_order_can_be_changed(): void
    {
        $admin = $this->admin();
        $last = (int) College::max('display_order');

        $this->actingAs($admin)->post('/admin/colleges', ['name' => 'Order Test College'])->assertRedirect();
        $college = College::where('name', 'Order Test College')->firstOrFail();
        $this->assertSame($last + 1, $college->display_order);

        $this->actingAs($admin)->put("/admin/colleges/{$college->id}", ['name' => 'Order Test College', 'display_order' => 1])->assertRedirect();
        $this->assertSame(1, $college->fresh()->display_order);

        // Leaving the field empty on update keeps the current order.
        $this->actingAs($admin)->put("/admin/colleges/{$college->id}", ['name' => 'Order Test College', 'display_order' => null])->assertRedirect();
        $this->assertSame(1, $college->fresh()->display_order);

        College::where('display_order', 1)->where('id', '!=', $college->id)->update(['display_order' => 50]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('colleges.0.name', 'Order Test College'));
    }
}
