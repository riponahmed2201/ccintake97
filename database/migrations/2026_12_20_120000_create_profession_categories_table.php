<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Old hard-coded names that are now covered by one of the six home page professions. */
    private const RENAMED = [
        'Armed Forces' => 'Armed Forces & Defence',
        'Medical & Healthcare' => 'Medicine & Healthcare',
        'Engineering & Technology' => 'Technology & Engineering',
        'Government Service' => 'Public Service & Diplomacy',
        'Legal Profession' => 'Law & Justice',
    ];

    public function up(): void
    {
        Schema::create('profession_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80)->unique();
            $table->string('description', 400)->nullable();
            $table->string('highlight', 120)->nullable();
            $table->string('icon', 30)->nullable();
            $table->boolean('show_on_home')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();
        });

        $home = [
            ['Armed Forces & Defence', 'shield', 'Batchmates serving in the Army, Navy and Air Force and in the nation’s defence.', 'Army · Navy · Air Force'],
            ['Medicine & Healthcare', 'stethoscope', 'Doctors, surgeons, specialists and public-health professionals, at home and abroad.', 'Hospitals · Research · Public health'],
            ['Technology & Engineering', 'cpu', 'Engineers, technologists and founders building software, infrastructure and businesses.', 'Engineering · Software · Startups'],
            ['Public Service & Diplomacy', 'globe', 'Civil servants and diplomats serving Bangladesh at home and overseas.', 'Civil service · Foreign affairs'],
            ['Banking & Finance', 'coins', 'Bankers, financial professionals and entrepreneurs across banking, capital and trade.', 'Banking · Finance · Business'],
            ['Law & Justice', 'scale', 'Advocates, jurists and legal professionals in the courts and in corporate practice.', 'Courts · Corporate law'],
        ];

        $others = [
            'Private Service', 'Business', 'Self-Employed', 'Education & Research', 'Police & Law Enforcement',
            'NGO & Development Sector', 'Journalism & Media', 'Consultancy', 'Freelancer', 'Entrepreneur',
            'Homemaker', 'Others',
        ];

        // Card texts an admin already edited under Landing Sections are carried over.
        $saved = json_decode((string) DB::table('system_settings')->where('key', 'cms_sectors')->value('value'), true);

        $rows = [];
        foreach ($home as $i => [$name, $icon, $description, $highlight]) {
            $rows[] = [
                'name' => $name,
                'icon' => $icon,
                'description' => $saved[$i]['description'] ?? $description,
                'highlight' => $saved[$i]['highlight'] ?? $highlight,
                'show_on_home' => true,
                'display_order' => $i + 1,
            ];
        }
        foreach ($others as $i => $name) {
            $rows[] = [
                'name' => $name,
                'icon' => null,
                'description' => null,
                'highlight' => null,
                'show_on_home' => false,
                'display_order' => count($home) + $i + 1,
            ];
        }

        foreach ($rows as $row) {
            DB::table('profession_categories')->insert($row + ['created_at' => now(), 'updated_at' => now()]);
        }

        foreach (self::RENAMED as $old => $new) {
            DB::table('member_profiles')->where('job_type', $old)->update(['job_type' => $new]);
        }
    }

    public function down(): void
    {
        foreach (self::RENAMED as $old => $new) {
            DB::table('member_profiles')->where('job_type', $new)->update(['job_type' => $old]);
        }

        Schema::dropIfExists('profession_categories');
    }
};
