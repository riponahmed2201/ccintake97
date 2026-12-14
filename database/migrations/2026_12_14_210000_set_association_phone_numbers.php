<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The association's real phone numbers replace the placeholder one. A number an admin
 * entered in Admin → Settings is left alone.
 */
return new class extends Migration
{
    private const NUMBERS = '01817181781, 01926662227';

    public function up(): void
    {
        $current = DB::table('system_settings')->where('key', 'contact_phone')->value('value');

        if ($current === null) {
            DB::table('system_settings')->insert([
                'key' => 'contact_phone',
                'value' => self::NUMBERS,
                'group' => 'general',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return;
        }

        if (trim($current) === '' || preg_replace('/\D/', '', $current) === '8801711000097') {
            DB::table('system_settings')->where('key', 'contact_phone')->update(['value' => self::NUMBERS, 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        // The placeholder number is intentionally not restored.
    }
};
