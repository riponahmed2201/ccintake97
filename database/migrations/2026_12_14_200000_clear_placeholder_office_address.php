<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The public address line shipped as a placeholder. It is hidden when empty, so clear the
 * placeholder copies; an address an admin typed in Admin → Settings is left alone.
 */
return new class extends Migration
{
    private const PLACEHOLDERS = [
        'intake 97 secretariat, dhaka, bangladesh',
        'dhaka, bangladesh',
    ];

    public function up(): void
    {
        $current = DB::table('system_settings')->where('key', 'office_address')->value('value');

        if (is_string($current) && in_array(strtolower(trim($current)), self::PLACEHOLDERS, true)) {
            DB::table('system_settings')->where('key', 'office_address')->update(['value' => '', 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        // The placeholder address is intentionally not restored.
    }
};
