<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Puts the ten college hero photos into the CMS (Admin → Hero & Banners).
 *
 * The home page only shows the built-in college photos while the CMS has no active slide, so a
 * single uploaded slide used to hide all of them. As real CMS slides they can be reordered,
 * switched off or replaced without that surprise. Slides already in the CMS stay first; a college
 * that already has the same photo as a slide is skipped, so this is safe to run twice.
 */
return new class extends Migration
{
    /** @var array<string, array{0: string, 1: string, 2: string, 3: float}> short name => [title, image, position, overlay dim] */
    private const SLIDES = [
        'FCC' => ['Faujdarhat Cadet College', '/images/campus/hero-fcc.jpg', 'center 45%', 0.35],
        'JCC' => ['Jhenaidah Cadet College', '/images/colleges/jcc-hero.jpg', 'center 50%', 0.2],
        'MCC' => ['Mirzapur Cadet College', '/images/colleges/mcc-hero.jpg', 'center 50%', 0.4],
        'RCC' => ['Rajshahi Cadet College', '/images/colleges/rcc-hero.jpg', 'center 50%', 0.3],
        'SCC' => ['Sylhet Cadet College', '/images/campus/hero-scc.jpg', 'center 50%', 0.5],
        'CCR' => ['Rangpur Cadet College', '/images/colleges/ccr-hero.jpg', 'center 50%', 0.35],
        'BCC' => ['Barishal Cadet College', '/images/colleges/bcc-hero.jpg', 'center 50%', 0.35],
        'PCC' => ['Pabna Cadet College', '/images/colleges/pcc-hero.jpg', 'center 50%', 0.4],
        'MGCC' => ["Mymensingh Girls' Cadet College", '/images/colleges/mgcc-hero.jpg', 'center 50%', 0.35],
        'CCC' => ['Cumilla Cadet College', '/images/colleges/ccc-hero.jpg', 'center 50%', 0.35],
    ];

    public function up(): void
    {
        $existing = DB::table('hero_slides')->get(['college_code', 'image_path']);
        $order = (int) DB::table('hero_slides')->max('display_order');

        // Follow the college order chosen in Admin → Cadet Colleges.
        $colleges = DB::table('colleges')->pluck('display_order', 'short_name');
        $codes = array_keys(self::SLIDES);
        usort($codes, fn (string $a, string $b): int => ($colleges[$a] ?? 999) <=> ($colleges[$b] ?? 999));

        foreach ($codes as $code) {
            [$title, $image, $position, $dim] = self::SLIDES[$code];

            if ($existing->contains(fn ($s) => $s->college_code === $code && $s->image_path === $image)) {
                continue;
            }

            DB::table('hero_slides')->insert([
                'title' => $title,
                'college_code' => $code,
                'image_path' => $image,
                'object_position' => $position,
                'overlay_dim' => $dim,
                'display_order' => ++$order,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        foreach (self::SLIDES as $code => [, $image]) {
            DB::table('hero_slides')->where('college_code', $code)->where('image_path', $image)->delete();
        }
    }
};
