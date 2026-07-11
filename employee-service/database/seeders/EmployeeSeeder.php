<?php
// employee-service/database/seeders/EmployeeSeeder.php

namespace Database\Seeders;

use App\Models\Employee;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        // Reset table
        Employee::query()->delete();

        $employees = [
            // Karyawan Head Office
            [
                'user_id' => 1, // Super Admin
                'nama_lengkap' => 'Budi Santoso',
                'nomor_induk_karyawan' => '2026.01.00001',
                'alamat' => 'Jl. Sudirman No. 1, Jakarta',
                'branch_id' => 1, // Head Office
                'position_id' => 1, // Direktur Utama
                'tanggal_gabung' => '2020-01-01',
                'tanggal_mulai_kontrak' => '2020-01-01',
                'tanggal_akhir_kontrak' => null,
                'status' => 'aktif',
            ],
            [
                'user_id' => 2, // Admin HRD
                'nama_lengkap' => 'Siti Rahayu',
                'nomor_induk_karyawan' => '2026.01.00002',
                'alamat' => 'Jl. Gatot Subroto No. 2, Jakarta',
                'branch_id' => 1, // Head Office
                'position_id' => 4, // Manager HRD
                'tanggal_gabung' => '2020-06-01',
                'tanggal_mulai_kontrak' => '2020-06-01',
                'tanggal_akhir_kontrak' => null,
                'status' => 'aktif',
            ],
            [
                'user_id' => 3, // Admin Cabang Bandung
                'nama_lengkap' => 'Andi Wijaya',
                'nomor_induk_karyawan' => '2026.01.00003',
                'alamat' => 'Jl. Asia Afrika No. 123, Bandung',
                'branch_id' => 2, // Cabang Bandung
                'position_id' => 11, // Supervisor Cabang Bandung
                'tanggal_gabung' => '2021-03-01',
                'tanggal_mulai_kontrak' => '2021-03-01',
                'tanggal_akhir_kontrak' => '2026-03-01',
                'status' => 'aktif',
            ],
            [
                'user_id' => 4, // Admin Cabang Garut
                'nama_lengkap' => 'Dewi Lestari',
                'nomor_induk_karyawan' => '2026.01.00004',
                'alamat' => 'Jl. Ahmad Yani No. 45, Garut',
                'branch_id' => 3, // Cabang Garut
                'position_id' => 18, // Staff Operasional Garut
                'tanggal_gabung' => '2021-06-01',
                'tanggal_mulai_kontrak' => '2021-06-01',
                'tanggal_akhir_kontrak' => '2026-06-01',
                'status' => 'aktif',
            ],
            [
                'user_id' => 5, // Admin Purchasing
                'nama_lengkap' => 'Rudi Hermawan',
                'nomor_induk_karyawan' => '2026.01.00005',
                'alamat' => 'Jl. Merdeka No. 67, Jakarta',
                'branch_id' => 1, // Head Office
                'position_id' => 2, // Manager Operasional
                'tanggal_gabung' => '2020-09-01',
                'tanggal_mulai_kontrak' => '2020-09-01',
                'tanggal_akhir_kontrak' => null,
                'status' => 'aktif',
            ],
            [
                'user_id' => 6, // Staff Purchasing
                'nama_lengkap' => 'Eko Prasetyo',
                'nomor_induk_karyawan' => '2026.01.00006',
                'alamat' => 'Jl. Buah Batu No. 89, Bandung',
                'branch_id' => 2, // Cabang Bandung
                'position_id' => 17, // Staff Operasional Bandung
                'tanggal_gabung' => '2022-01-01',
                'tanggal_mulai_kontrak' => '2022-01-01',
                'tanggal_akhir_kontrak' => '2027-01-01',
                'status' => 'aktif',
            ],
            [
                'user_id' => 7, // Karyawan
                'nama_lengkap' => 'Fajar Nugroho',
                'nomor_induk_karyawan' => '2026.01.00007',
                'alamat' => 'Jl. Setiabudi No. 12, Bandung',
                'branch_id' => 2, // Cabang Bandung
                'position_id' => 16, // Staff IT Bandung
                'tanggal_gabung' => '2022-06-01',
                'tanggal_mulai_kontrak' => '2022-06-01',
                'tanggal_akhir_kontrak' => '2025-06-01',
                'status' => 'aktif',
            ],
            // Karyawan dengan kontrak berakhir (untuk testing)
            [
                'user_id' => 8,
                'nama_lengkap' => 'Gita Permata',
                'nomor_induk_karyawan' => '2026.01.00008',
                'alamat' => 'Jl. Ciledug No. 34, Garut',
                'branch_id' => 3, // Cabang Garut
                'position_id' => 18, // Staff Operasional Garut
                'tanggal_gabung' => '2023-01-01',
                'tanggal_mulai_kontrak' => '2023-01-01',
                'tanggal_akhir_kontrak' => '2024-12-31',
                'status' => 'kontrak_berakhir',
            ],
            // Karyawan dengan kontrak akan berakhir (30 hari)
            [
                'user_id' => 9,
                'nama_lengkap' => 'Hendra Kusuma',
                'nomor_induk_karyawan' => '2026.01.00009',
                'alamat' => 'Jl. Pajajaran No. 67, Sukabumi',
                'branch_id' => 4, // Cabang Sukabumi
                'position_id' => 13, // Staff HRD
                'tanggal_gabung' => '2023-06-01',
                'tanggal_mulai_kontrak' => '2023-06-01',
                'tanggal_akhir_kontrak' => date('Y-m-d', strtotime('+20 days')),
                'status' => 'aktif',
            ],
        ];

        foreach ($employees as $employee) {
            Employee::create($employee);
        }
    }
}
