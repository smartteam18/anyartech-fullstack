<?php
// purchasing-service/database/seeders/VendorSeeder.php

namespace Database\Seeders;

use App\Models\Vendor;
use Illuminate\Database\Seeder;

class VendorSeeder extends Seeder
{
    public function run(): void
    {
        // Reset table
        Vendor::query()->delete();

        $vendors = [
            [
                'name' => 'PT. Sumber Makmur Abadi',
                'code' => 'VND-001',
                'contact_person' => 'Budi Santoso',
                'phone' => '081234567890',
                'email' => 'info@sumbermakmur.com',
                'address' => 'Jl. Industri Raya No. 123, Jakarta Pusat, DKI Jakarta',
                'npwp' => '12.345.678.9-123.000',
                'payment_term_days' => 30,
                'is_active' => true,
            ],
            [
                'name' => 'CV. Jaya Abadi Mandiri',
                'code' => 'VND-002',
                'contact_person' => 'Siti Rahayu',
                'phone' => '081987654321',
                'email' => 'info@jayaabadi.com',
                'address' => 'Jl. Raya Bandung No. 45, Bandung, Jawa Barat',
                'npwp' => '98.765.432.1-321.000',
                'payment_term_days' => 45,
                'is_active' => true,
            ],
            [
                'name' => 'PT. Maju Terus Jaya',
                'code' => 'VND-003',
                'contact_person' => 'Andi Wijaya',
                'phone' => '081555123456',
                'email' => 'info@majuterus.com',
                'address' => 'Jl. Merdeka No. 67, Garut, Jawa Barat',
                'npwp' => '45.678.901.2-234.000',
                'payment_term_days' => 60,
                'is_active' => true,
            ],
            [
                'name' => 'UD. Berkah Sejahtera',
                'code' => 'VND-004',
                'contact_person' => 'Dewi Lestari',
                'phone' => '081777888999',
                'email' => 'info@berkahsejahtera.com',
                'address' => 'Jl. Pajajaran No. 89, Sukabumi, Jawa Barat',
                'npwp' => '56.789.012.3-345.000',
                'payment_term_days' => 30,
                'is_active' => true,
            ],
            [
                'name' => 'PT. Teknologi Nusantara',
                'code' => 'VND-005',
                'contact_person' => 'Rudi Hermawan',
                'phone' => '081666555444',
                'email' => 'info@teknologinusantara.com',
                'address' => 'Jl. Gatot Subroto No. 12, Jakarta Selatan, DKI Jakarta',
                'npwp' => '67.890.123.4-456.000',
                'payment_term_days' => 30,
                'is_active' => true,
            ],
            [
                'name' => 'CV. Kreatif Mandiri',
                'code' => 'VND-006',
                'contact_person' => 'Eko Prasetyo',
                'phone' => '081444555666',
                'email' => 'info@kreatifmandiri.com',
                'address' => 'Jl. Asia Afrika No. 78, Bandung, Jawa Barat',
                'npwp' => '78.901.234.5-567.000',
                'payment_term_days' => 45,
                'is_active' => false, // Nonaktif
            ],
        ];

        foreach ($vendors as $vendor) {
            Vendor::create($vendor);
        }
    }
}
