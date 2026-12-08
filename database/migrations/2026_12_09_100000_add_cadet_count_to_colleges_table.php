<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('colleges', function (Blueprint $table) {
            // Cadets admitted from this college in the 1997 intake. Left empty until confirmed by the batch.
            $table->unsignedSmallInteger('cadet_count')->nullable()->after('intake_number');
        });
    }

    public function down(): void
    {
        Schema::table('colleges', function (Blueprint $table) {
            $table->dropColumn('cadet_count');
        });
    }
};
