<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InitialAdminsSeedTest extends TestCase
{
    use RefreshDatabase;

    public function test_four_initial_admins_are_seeded_and_edits_survive_reseeding(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        $arif = User::where('email', 'arif.bcc@intake97.com')->firstOrFail();
        $this->assertTrue($arif->hasRole('association_admin'));
        $this->assertSame(4, User::role('association_admin')->count());

        $arif->update(['name' => 'Arif Edited']);
        $this->seed(ReferenceDataSeeder::class);

        $this->assertSame('Arif Edited', $arif->fresh()->name);
        $this->assertSame(4, User::role('association_admin')->count());
    }
}
