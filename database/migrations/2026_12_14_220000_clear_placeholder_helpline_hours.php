<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The helpline hours line shipped as a placeholder. It is hidden when empty, so clear the
 * placeholder copy; hours an admin typed in Admin → Settings are left alone.
 */
return new class extends Migration
{
    public function up(): void
    {
        $current = DB::table('system_settings')->where('key', 'contact_hours')->value('value');

        if (is_string($current) && trim($current) === 'Sun – Thu · 10:00 – 18:00 (Dhaka time)') {
            DB::table('system_settings')->where('key', 'contact_hours')->update(['value' => '', 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        // The placeholder hours are intentionally not restored.
    }
};
