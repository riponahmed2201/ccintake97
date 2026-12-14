<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The three Mirzapur house pictures were blurry flag crops, not the house buildings.
 * Removes only those bundled files from the cards; an admin's own upload is never touched.
 */
return new class extends Migration
{
    private const FLAGS = [
        '/images/houses/mcc-nazrul.jpg',
        '/images/houses/mcc-suhrawardy.jpg',
        '/images/houses/mcc-fazlul-haque.jpg',
    ];

    public function up(): void
    {
        DB::table('college_houses')
            ->whereIn('image_path', self::FLAGS)
            ->update(['image_path' => null, 'image_credit' => null]);
    }

    public function down(): void
    {
        // The flag pictures are intentionally gone.
    }
};
