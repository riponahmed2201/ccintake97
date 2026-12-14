<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The association's real contact address replaces the placeholder one. If an admin has already
 * set a different address in Admin → Settings, it is left alone.
 */
return new class extends Migration
{
    private const EMAIL = 'ccintake97@gmail.com';

    private const PLACEHOLDERS = ['contact@intake97.com', 'secretariat@intake97.com'];

    public function up(): void
    {
        $current = DB::table('system_settings')->where('key', 'contact_email')->value('value');

        if ($current === null) {
            DB::table('system_settings')->insert([
                'key' => 'contact_email',
                'value' => self::EMAIL,
                'group' => 'general',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return;
        }

        if ($current === '' || in_array(strtolower(trim($current)), self::PLACEHOLDERS, true)) {
            DB::table('system_settings')->where('key', 'contact_email')->update(['value' => self::EMAIL, 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        // The previous placeholder is intentionally not restored.
    }
};
