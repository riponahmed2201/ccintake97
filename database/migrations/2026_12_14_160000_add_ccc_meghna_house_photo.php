<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Photo of Meghna House, Comilla Cadet College (Ibrahim Husain Meraj, CC BY-SA 4.0, Wikimedia Commons).
 * Only fills an empty photo, so an admin's own upload is kept.
 */
return new class extends Migration
{
    private const IMAGE = '/images/houses/ccc-meghna.jpg';

    public function up(): void
    {
        $college = DB::table('colleges')->where('short_name', 'CCC')->value('id');

        if ($college) {
            DB::table('college_houses')
                ->where('college_id', $college)
                ->where('name', 'Meghna')
                ->whereNull('image_path')
                ->update(['image_path' => self::IMAGE, 'image_credit' => 'Ibrahim Husain Meraj, CC BY-SA 4.0, via Wikimedia Commons']);
        }
    }

    public function down(): void
    {
        DB::table('college_houses')->where('image_path', self::IMAGE)->update(['image_path' => null, 'image_credit' => null]);
    }
};
