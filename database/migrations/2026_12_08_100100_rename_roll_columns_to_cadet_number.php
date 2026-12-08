<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->renameColumn('college_roll_no', 'college_cadet_no');
        });

        Schema::table('membership_applications', function (Blueprint $table) {
            $table->renameColumn('declared_roll_no', 'declared_cadet_no');
        });
    }

    public function down(): void
    {
        Schema::table('membership_applications', function (Blueprint $table) {
            $table->renameColumn('declared_cadet_no', 'declared_roll_no');
        });

        Schema::table('members', function (Blueprint $table) {
            $table->renameColumn('college_cadet_no', 'college_roll_no');
        });
    }
};
