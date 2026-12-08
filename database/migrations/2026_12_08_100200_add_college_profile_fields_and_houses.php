<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('colleges', function (Blueprint $table) {
            $table->string('tagline', 255)->nullable()->after('description');
            // College-specific intake number (e.g. 23 for the 23rd intake), used in the membership ID.
            $table->unsignedSmallInteger('intake_number')->nullable()->after('tagline');
            $table->string('ex_cadet_association_url', 255)->nullable()->after('website');
        });

        Schema::create('college_houses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('college_id')->constrained('colleges')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('color', 50)->nullable();
            $table->unsignedSmallInteger('display_order')->default(0);
            $table->timestamps();

            $table->unique(['college_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('college_houses');

        Schema::table('colleges', function (Blueprint $table) {
            $table->dropColumn(['tagline', 'intake_number', 'ex_cadet_association_url']);
        });
    }
};
