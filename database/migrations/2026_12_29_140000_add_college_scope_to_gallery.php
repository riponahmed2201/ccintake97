<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gallery_items', function (Blueprint $table) {
            // Null means an association-wide photo.
            $table->foreignId('college_id')->nullable()->constrained('colleges')->nullOnDelete();
        });

        Schema::table('users', function (Blueprint $table) {
            // The college a college_admin looks after.
            $table->foreignId('managed_college_id')->nullable()->constrained('colleges')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('gallery_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('college_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('managed_college_id');
        });
    }
};
