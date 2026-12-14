<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The "Where we lead" and welfare cards once shipped with made-up placeholder figures
 * (84 officers, ৳42M+ disbursed, …). If an admin saved those placeholders untouched,
 * remove the saved copy so the site falls back to the new, figure-free text.
 * Anything an admin actually edited is left alone.
 */
return new class extends Migration
{
    /** Old placeholder values: setting key => [field => values per card in order]. */
    private const PLACEHOLDERS = [
        'cms_sectors' => ['count' => ['84', '96', '114', '24', '86', '48']],
        'cms_welfare' => ['figure' => ['৳42M+', '18', '12,000+', 'Alumni']],
    ];

    public function up(): void
    {
        foreach (self::PLACEHOLDERS as $key => $checks) {
            $raw = DB::table('system_settings')->where('key', $key)->value('value');
            $items = is_string($raw) ? json_decode($raw, true) : null;

            if (! is_array($items)) {
                continue;
            }

            foreach ($checks as $field => $expected) {
                if (array_column($items, $field) !== $expected) {
                    continue 2; // edited by an admin: keep it
                }
            }

            DB::table('system_settings')->where('key', $key)->delete();
        }
    }

    public function down(): void
    {
        // Placeholder figures are intentionally not restored.
    }
};
