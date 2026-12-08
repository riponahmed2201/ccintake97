<?php

namespace Tests\Feature;

use App\Models\College;
use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CollegeCadetCountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ReferenceDataSeeder::class);
    }

    public function test_cadet_count_is_empty_until_an_admin_confirms_it(): void
    {
        $this->assertNull(College::where('short_name', 'FCC')->value('cadet_count'));

        $this->get('/colleges')->assertInertia(fn (Assert $page) => $page
            ->where('colleges.0.cadet_count', null));
    }

    public function test_admin_can_set_and_validate_cadet_count(): void
    {
        $admin = User::factory()->create(['account_status' => 'active']);
        $admin->assignRole('super_admin');
        $fcc = College::where('short_name', 'FCC')->firstOrFail();

        $payload = ['name' => $fcc->name, 'short_name' => 'FCC', 'is_participating' => true, 'display_order' => 1];

        $this->actingAs($admin)->put("/admin/colleges/{$fcc->id}", $payload + ['cadet_count' => 54])
            ->assertSessionHasNoErrors();
        $this->assertSame(54, $fcc->fresh()->cadet_count);

        $this->actingAs($admin)->put("/admin/colleges/{$fcc->id}", $payload + ['cadet_count' => 0])
            ->assertSessionHasErrors('cadet_count');
    }
}
