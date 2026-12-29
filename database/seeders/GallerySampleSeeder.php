<?php

namespace Database\Seeders;

use App\Models\College;
use App\Models\GalleryItem;
use Illuminate\Database\Seeder;

/**
 * One sample campus photo per participating college, using the pictures bundled in public/images.
 * Public asset paths (leading "/") are never deleted from disk when a gallery photo is removed.
 */
class GallerySampleSeeder extends Seeder
{
    public function run(): void
    {
        $colleges = College::where('is_participating', true)->orderBy('display_order')->orderBy('id')->get();

        foreach ($colleges as $index => $college) {
            $code = strtolower((string) $college->short_name);
            $path = collect(["/images/campus/hero-{$code}.jpg", "/images/campus/hero-{$code}-sunset.jpg"])
                ->first(fn (string $candidate) => is_file(public_path(ltrim($candidate, '/'))));

            // Leave a college alone once it has photos of its own.
            if ($path === null || GalleryItem::where('college_id', $college->id)->exists()) {
                continue;
            }

            GalleryItem::create([
                'college_id' => $college->id,
                'title' => "{$college->short_name} Campus",
                'place_label' => $college->short_name,
                'category' => 'campus_life',
                'image_path' => $path,
                'display_order' => $index + 1,
                'is_active' => true,
            ]);
        }
    }
}
