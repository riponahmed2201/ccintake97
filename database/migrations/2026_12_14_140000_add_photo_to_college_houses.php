<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('college_houses', function (Blueprint $table) {
            // A path starting with "/" is a file bundled in public/; anything else is an upload.
            $table->string('image_path')->nullable()->after('color');
            // Photographer and licence, kept with the picture when it needs to be credited.
            $table->string('image_credit', 255)->nullable()->after('image_path');
        });
    }

    public function down(): void
    {
        Schema::table('college_houses', function (Blueprint $table) {
            $table->dropColumn(['image_path', 'image_credit']);
        });
    }
};
