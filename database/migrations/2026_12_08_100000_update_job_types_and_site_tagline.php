<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const JOB_TYPE_MAP = [
        'Police' => 'Police & Law Enforcement',
        'Defence' => 'Armed Forces',
        'Govt Job' => 'Government Service',
        'Doctor' => 'Medical & Healthcare',
        'Lawyer' => 'Legal Profession',
        'Engineer' => 'Engineering & Technology',
        'Banker' => 'Banking & Finance',
        'Teacher' => 'Education & Research',
        'Other' => 'Others',
        'Private Sector' => 'Private Service',
        'Healthcare' => 'Medical & Healthcare',
        'Legal Practice' => 'Legal Profession',
    ];

    private const OLD_TAGLINES = [
        'Cadet College 1997 Intake Alumni Community of Bangladesh',
        'Cadet College 1997 Intake Alumni Community',
    ];

    public function up(): void
    {
        foreach (self::JOB_TYPE_MAP as $old => $new) {
            DB::table('member_profiles')->where('job_type', $old)->update(['job_type' => $new]);
        }

        // Only replace the previous default tagline; keep any admin customisation.
        DB::table('system_settings')
            ->where('key', 'site_tagline')
            ->whereIn('value', self::OLD_TAGLINES)
            ->update(['value' => 'Friends Forever']);
    }

    public function down(): void
    {
        // Job type mapping is lossy (many-to-one) and intentionally not reversed.

        DB::table('system_settings')
            ->where('key', 'site_tagline')
            ->where('value', 'Friends Forever')
            ->update(['value' => self::OLD_TAGLINES[0]]);
    }
};
