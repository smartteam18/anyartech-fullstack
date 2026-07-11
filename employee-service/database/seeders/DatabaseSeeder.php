<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        DB::table('employees')->truncate();
        DB::table('positions')->truncate();
        DB::table('branches')->truncate();

        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->call([
            BranchSeeder::class,
            PositionSeeder::class,
            EmployeeSeeder::class,
        ]);
    }
}
