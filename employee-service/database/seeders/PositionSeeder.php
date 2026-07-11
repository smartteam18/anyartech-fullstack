<?php
// employee-service/database/seeders/PositionSeeder.php

namespace Database\Seeders;

use App\Models\Position;
use Illuminate\Database\Seeder;

class PositionSeeder extends Seeder
{
    public function run(): void
    {
        // Reset table
        Position::query()->delete();

        $positions = [
            // Level 4: Direktur
            [
                'name' => 'Direktur Utama',
                'level' => 4,
                'division' => 'Management',
                'parent_position_id' => null,
                'branch_id' => null,
            ],
            // Level 3: Manager
            [
                'name' => 'Manager Operasional',
                'level' => 3,
                'division' => 'Operasional',
                'parent_position_id' => 1,
                'branch_id' => null,
            ],
            [
                'name' => 'Manager IT',
                'level' => 3,
                'division' => 'IT',
                'parent_position_id' => 1,
                'branch_id' => null,
            ],
            [
                'name' => 'Manager HRD',
                'level' => 3,
                'division' => 'HRD',
                'parent_position_id' => 1,
                'branch_id' => null,
            ],
            [
                'name' => 'Manager Keuangan',
                'level' => 3,
                'division' => 'Finance',
                'parent_position_id' => 1,
                'branch_id' => null,
            ],
            [
                'name' => 'Manager Marketing',
                'level' => 3,
                'division' => 'Marketing',
                'parent_position_id' => 1,
                'branch_id' => null,
            ],
            // Level 2: Supervisor
            [
                'name' => 'Supervisor IT',
                'level' => 2,
                'division' => 'IT',
                'parent_position_id' => 3, // Manager IT
                'branch_id' => null,
            ],
            [
                'name' => 'Supervisor HRD',
                'level' => 2,
                'division' => 'HRD',
                'parent_position_id' => 4, // Manager HRD
                'branch_id' => null,
            ],
            [
                'name' => 'Supervisor Keuangan',
                'level' => 2,
                'division' => 'Finance',
                'parent_position_id' => 5, // Manager Keuangan
                'branch_id' => null,
            ],
            [
                'name' => 'Supervisor Marketing',
                'level' => 2,
                'division' => 'Marketing',
                'parent_position_id' => 6, // Manager Marketing
                'branch_id' => null,
            ],
            [
                'name' => 'Supervisor Cabang Bandung',
                'level' => 2,
                'division' => 'Operasional',
                'parent_position_id' => 2, // Manager Operasional
                'branch_id' => 2, // Cabang Bandung
            ],
            // Level 1: Staff
            [
                'name' => 'Staff IT',
                'level' => 1,
                'division' => 'IT',
                'parent_position_id' => 7, // Supervisor IT
                'branch_id' => null,
            ],
            [
                'name' => 'Staff HRD',
                'level' => 1,
                'division' => 'HRD',
                'parent_position_id' => 8, // Supervisor HRD
                'branch_id' => null,
            ],
            [
                'name' => 'Staff Keuangan',
                'level' => 1,
                'division' => 'Finance',
                'parent_position_id' => 9, // Supervisor Keuangan
                'branch_id' => null,
            ],
            [
                'name' => 'Staff Marketing',
                'level' => 1,
                'division' => 'Marketing',
                'parent_position_id' => 10, // Supervisor Marketing
                'branch_id' => null,
            ],
            [
                'name' => 'Staff IT Bandung',
                'level' => 1,
                'division' => 'IT',
                'parent_position_id' => 7, // Supervisor IT
                'branch_id' => 2, // Cabang Bandung
            ],
            [
                'name' => 'Staff Operasional Bandung',
                'level' => 1,
                'division' => 'Operasional',
                'parent_position_id' => 11, // Supervisor Cabang Bandung
                'branch_id' => 2, // Cabang Bandung
            ],
            [
                'name' => 'Staff Operasional Garut',
                'level' => 1,
                'division' => 'Operasional',
                'parent_position_id' => 11, // Supervisor Cabang Bandung
                'branch_id' => 3, // Cabang Garut
            ],
        ];

        foreach ($positions as $position) {
            Position::create($position);
        }
    }
}
