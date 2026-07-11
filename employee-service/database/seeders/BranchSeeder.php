<?php
// employee-service/database/seeders/BranchSeeder.php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    public function run(): void
    {

        Branch::query()->delete();

        $branches = [
            [
                'name' => 'Head Office',
                'code' => 'HOS',
                'parent_id' => null,
                'address' => 'Jl. Sudirman No. 1, Jakarta Pusat, DKI Jakarta',
                'is_active' => true,
            ],
            [
                'name' => 'Cabang Bandung',
                'code' => 'BDG',
                'parent_id' => 1, // Head Office
                'address' => 'Jl. Asia Afrika No. 123, Bandung, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Cabang Garut',
                'code' => 'GRT',
                'parent_id' => 1, // Head Office
                'address' => 'Jl. Ahmad Yani No. 45, Garut, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Cabang Sukabumi',
                'code' => 'SKB',
                'parent_id' => 1, // Head Office
                'address' => 'Jl. Pajajaran No. 67, Sukabumi, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Sub Cabang Bandung Selatan',
                'code' => 'BDG-S',
                'parent_id' => 2, // Cabang Bandung
                'address' => 'Jl. Buah Batu No. 89, Bandung Selatan, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Sub Cabang Bandung Utara',
                'code' => 'BDG-U',
                'parent_id' => 2, // Cabang Bandung
                'address' => 'Jl. Setiabudi No. 12, Bandung Utara, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Sub Cabang Garut Timur',
                'code' => 'GRT-T',
                'parent_id' => 3, // Cabang Garut
                'address' => 'Jl. Ciledug No. 34, Garut Timur, Jawa Barat',
                'is_active' => true,
            ],
            [
                'name' => 'Cabang Jakarta',
                'code' => 'JKT',
                'parent_id' => 1, // Head Office
                'address' => 'Jl. Gatot Subroto No. 56, Jakarta Selatan, DKI Jakarta',
                'is_active' => true,
            ],
        ];

        foreach ($branches as $branch) {
            Branch::create($branch);
        }
    }
}
