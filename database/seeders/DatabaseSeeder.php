<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(ReferenceDataSeeder::class);

        // Sample accounts use a well-known password, so they never go on a live site.
        if (! app()->isProduction()) {
            $this->call(DevSampleDataSeeder::class);
        }
    }
}
