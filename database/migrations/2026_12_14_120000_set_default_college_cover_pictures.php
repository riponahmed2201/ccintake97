<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Gives every college its main picture in the database, so it shows up in Admin → Cadet Colleges
 * and can be replaced there. Pictures an admin has already set are never touched.
 *
 * Paths starting with "/" are files bundled in public/; an admin upload replaces them.
 */
return new class extends Migration
{
    private const COVERS = [
        'FCC' => '/images/campus/fcc.jpg',
        'JCC' => '/images/colleges/jcc-card.jpg',
        'MCC' => '/images/colleges/mcc-card.jpg',
        'RCC' => '/images/colleges/rcc-card.jpg',
        'SCC' => '/images/campus/scc.jpg',
        'CCR' => '/images/colleges/ccr-card.jpg',
        'BCC' => '/images/colleges/bcc-card.jpg',
        'PCC' => '/images/colleges/pcc-card.jpg',
        'MGCC' => '/images/colleges/mgcc-card.jpg',
        'CCC' => '/images/colleges/ccc-card.jpg',
    ];

    public function up(): void
    {
        foreach (self::COVERS as $short => $path) {
            DB::table('colleges')
                ->where('short_name', $short)
                ->whereNull('cover_image_path')
                ->update(['cover_image_path' => $path]);
        }
    }

    public function down(): void
    {
        foreach (self::COVERS as $short => $path) {
            DB::table('colleges')->where('short_name', $short)->where('cover_image_path', $path)->update(['cover_image_path' => null]);
        }
    }
};
