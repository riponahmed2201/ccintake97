<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('story_photos', function (Blueprint $table) {
            // Null means an association-wide photo.
            $table->foreignId('college_id')->nullable()->constrained('colleges')->nullOnDelete();
        });

        // Photos already labelled with a college code belong to that college.
        foreach (DB::table('colleges')->get(['id', 'short_name']) as $college) {
            DB::table('story_photos')->where('place_label', $college->short_name)->update(['college_id' => $college->id]);
        }
    }

    public function down(): void
    {
        Schema::table('story_photos', function (Blueprint $table) {
            $table->dropConstrainedForeignId('college_id');
        });
    }
};
