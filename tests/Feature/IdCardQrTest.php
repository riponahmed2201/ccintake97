<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class IdCardQrTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_id_card_carries_a_scannable_qr_image(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        $user = User::factory()->create(['account_status' => 'active']);
        $user->assignRole('super_admin');
        $user->member()->create([
            'intake_year' => 1997,
            'membership_status' => 'active',
            'verification_status' => 'verified',
        ]);

        $this->actingAs($user)->get('/member/id-card')->assertOk()->assertInertia(
            fn (Assert $page) => $page->component('member/id-card')
                ->where('qrImage', fn (string $src) => str_starts_with($src, 'data:image/svg+xml;base64,')),
        );
    }
}
