<?php

namespace Tests\Feature;

use App\Models\SystemSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PlaceholderLandingFiguresTest extends TestCase
{
    use RefreshDatabase;

    private function runMigration(): void
    {
        (require database_path('migrations/2026_12_14_180000_drop_placeholder_landing_figures.php'))->up();
    }

    public function test_untouched_placeholder_welfare_figures_are_removed(): void
    {
        SystemSetting::set('cms_welfare', [
            ['figure' => '৳42M+', 'label' => 'Disbursed', 'title' => 'A', 'description' => 'a'],
            ['figure' => '18', 'label' => 'Scholars', 'title' => 'B', 'description' => 'b'],
            ['figure' => '12,000+', 'label' => 'Families', 'title' => 'C', 'description' => 'c'],
            ['figure' => 'Alumni', 'label' => 'Rates', 'title' => 'D', 'description' => 'd'],
        ], 'cms');

        $this->runMigration();

        $this->assertSame(0, DB::table('system_settings')->where('key', 'cms_welfare')->count());
    }

    public function test_figures_an_admin_edited_are_kept(): void
    {
        SystemSetting::set('cms_welfare', [
            ['figure' => '৳5M', 'label' => 'Raised', 'title' => 'A', 'description' => 'a'],
            ['figure' => '18', 'label' => 'Scholars', 'title' => 'B', 'description' => 'b'],
            ['figure' => '12,000+', 'label' => 'Families', 'title' => 'C', 'description' => 'c'],
            ['figure' => 'Alumni', 'label' => 'Rates', 'title' => 'D', 'description' => 'd'],
        ], 'cms');

        $this->runMigration();

        $this->assertSame(1, DB::table('system_settings')->where('key', 'cms_welfare')->count());
    }
}
