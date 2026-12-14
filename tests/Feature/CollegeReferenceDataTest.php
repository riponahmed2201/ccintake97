<?php

namespace Tests\Feature;

use App\Models\College;
use App\Support\CadetProfileOptions;
use App\Support\CollegeReferenceData;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CollegeReferenceDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeding_applies_intake_numbers_houses_colours_and_alumni_sites(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        $ccr = College::where('short_name', 'CCR')->firstOrFail();
        $this->assertSame(23, $ccr->intake_number);
        $this->assertSame(
            ['Omar Faruque' => 'Blue', 'Titumir' => 'Yellow', 'Birshrestho Jahangir' => 'Green'],
            $ccr->houses->pluck('color', 'name')->all(),
        );
        $this->assertSame('https://www.acoc-bd.com/', College::where('short_name', 'CCC')->value('ex_cadet_association_url'));
    }

    public function test_every_college_has_reference_data_and_valid_house_colours(): void
    {
        $this->seed(ReferenceDataSeeder::class);

        foreach (College::where('is_participating', true)->pluck('short_name') as $short) {
            $this->assertArrayHasKey($short, CollegeReferenceData::DATA, "{$short} has no reference data");
        }

        foreach (CollegeReferenceData::DATA as $short => $data) {
            foreach ($data['houses'] as $house => $color) {
                $this->assertTrue($color === null || in_array($color, CadetProfileOptions::HOUSE_COLORS, true), "{$short} {$house} colour {$color}");
            }
        }
    }

    public function test_reseeding_does_not_overwrite_admin_edits(): void
    {
        $this->seed(ReferenceDataSeeder::class);
        College::where('short_name', 'CCR')->update(['intake_number' => 99]);
        College::where('short_name', 'CCR')->first()->houses()->where('name', 'Titumir')->update(['color' => 'Purple']);

        $this->seed(ReferenceDataSeeder::class);

        $ccr = College::where('short_name', 'CCR')->firstOrFail();
        $this->assertSame(99, $ccr->intake_number);
        $this->assertSame('Purple', $ccr->houses->firstWhere('name', 'Titumir')->color);
    }
}
