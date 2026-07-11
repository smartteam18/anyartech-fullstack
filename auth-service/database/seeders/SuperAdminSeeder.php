<?php
// auth-service/database/seeders/SuperAdminSeeder.php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        // Super Admin
        User::create([
            'name' => 'Super Admin',
            'email' => 'superadmin@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'superadmin',
            'branch_id' => null,
            'is_active' => true,
        ]);

        // Admin HRD
        User::create([
            'name' => 'Admin HRD',
            'email' => 'adminhrd@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'admin_hrd',
            'branch_id' => null,
            'is_active' => true,
        ]);

        // Admin Cabang Bandung
        User::create([
            'name' => 'Admin Cabang Bandung',
            'email' => 'adminbdg@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'admin_cabang',
            'branch_id' => 2, // ID cabang Bandung di db_hrm
            'is_active' => true,
        ]);

        // Admin Cabang Garut
        User::create([
            'name' => 'Admin Cabang Garut',
            'email' => 'admingrt@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'admin_cabang',
            'branch_id' => 3, // ID cabang Garut di db_hrm
            'is_active' => true,
        ]);

        // Admin Purchasing
        User::create([
            'name' => 'Admin Purchasing',
            'email' => 'adminpurchasing@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'admin_purchasing',
            'branch_id' => null,
            'is_active' => true,
        ]);

        // Staff Purchasing
        User::create([
            'name' => 'Staff Purchasing Bandung',
            'email' => 'staffpurchasing@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'staff_purchasing',
            'branch_id' => 2, // ID cabang Bandung di db_hrm
            'is_active' => true,
        ]);

        // Karyawan
        User::create([
            'name' => 'Karyawan',
            'email' => 'karyawan@anyartech.com',
            'password' => Hash::make('password123'),
            'role' => 'karyawan',
            'branch_id' => 2,
            'is_active' => true,
        ]);
    }
}
