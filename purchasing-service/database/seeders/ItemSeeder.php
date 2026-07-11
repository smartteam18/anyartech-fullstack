<?php
// purchasing-service/database/seeders/ItemSeeder.php

namespace Database\Seeders;

use App\Models\Item;
use Illuminate\Database\Seeder;

class ItemSeeder extends Seeder
{
    public function run(): void
    {
        // Reset table
        Item::query()->delete();

        $items = [
            // Elektronik
            [
                'code' => 'ITM-0001',
                'name' => 'Laptop HP Pavilion 14',
                'description' => 'Laptop HP Pavilion 14-inch, Intel Core i5, RAM 8GB, SSD 512GB',
                'category' => 'Elektronik',
                'unit' => 'unit',
                'default_vendor_id' => 1,
                'last_price' => 8500000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0002',
                'name' => 'Printer Epson L3210',
                'description' => 'Printer ink tank Epson L3210, 3-in-1 (Print, Scan, Copy)',
                'category' => 'Elektronik',
                'unit' => 'unit',
                'default_vendor_id' => 1,
                'last_price' => 2500000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0003',
                'name' => 'Monitor LED 24 Inch',
                'description' => 'Monitor LED 24 Inch Full HD, resolusi 1920x1080',
                'category' => 'Elektronik',
                'unit' => 'unit',
                'default_vendor_id' => 5,
                'last_price' => 1800000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0004',
                'name' => 'Keyboard Wireless Logitech',
                'description' => 'Keyboard wireless Logitech MK235, tahan air',
                'category' => 'Elektronik',
                'unit' => 'unit',
                'default_vendor_id' => 5,
                'last_price' => 450000,
                'is_active' => true,
            ],
            // ATK
            [
                'code' => 'ITM-0005',
                'name' => 'Kertas A4 80gsm',
                'description' => 'Kertas A4 80gsm, isi 500 lembar per rim',
                'category' => 'ATK',
                'unit' => 'rim',
                'default_vendor_id' => 2,
                'last_price' => 45000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0006',
                'name' => 'Buku Notes A5',
                'description' => 'Buku notes A5, 100 lembar, cover hardcover',
                'category' => 'ATK',
                'unit' => 'pcs',
                'default_vendor_id' => 2,
                'last_price' => 15000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0007',
                'name' => 'Pulpen Standar',
                'description' => 'Pulpen standar, tinta hitam, pack isi 12',
                'category' => 'ATK',
                'unit' => 'pack',
                'default_vendor_id' => 2,
                'last_price' => 25000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0008',
                'name' => 'Map Folder',
                'description' => 'Map folder kertas, ukuran A4, warna putih',
                'category' => 'ATK',
                'unit' => 'pcs',
                'default_vendor_id' => 4,
                'last_price' => 5000,
                'is_active' => true,
            ],
            // Furnitur
            [
                'code' => 'ITM-0009',
                'name' => 'Meja Kerja Kayu',
                'description' => 'Meja kerja kayu jati, ukuran 120x60x75 cm',
                'category' => 'Furnitur',
                'unit' => 'unit',
                'default_vendor_id' => 3,
                'last_price' => 1500000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0010',
                'name' => 'Kursi Kantor',
                'description' => 'Kursi kantor ergonomis, berbahan mesh, tinggi dapat diatur',
                'category' => 'Furnitur',
                'unit' => 'unit',
                'default_vendor_id' => 3,
                'last_price' => 850000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0011',
                'name' => 'Lemari Arsip',
                'description' => 'Lemari arsip 4 laci, berbahan besi, warna grey',
                'category' => 'Furnitur',
                'unit' => 'unit',
                'default_vendor_id' => 3,
                'last_price' => 2200000,
                'is_active' => true,
            ],
            // Kebersihan
            [
                'code' => 'ITM-0012',
                'name' => 'Lap Kain Mikrofiber',
                'description' => 'Lap kain mikrofiber, ukuran 30x30 cm, pack isi 3',
                'category' => 'Kebersihan',
                'unit' => 'pack',
                'default_vendor_id' => 4,
                'last_price' => 20000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0013',
                'name' => 'Sabun Cuci Tangan',
                'description' => 'Sabun cuci tangan antiseptik, 500ml',
                'category' => 'Kebersihan',
                'unit' => 'botol',
                'default_vendor_id' => 4,
                'last_price' => 15000,
                'is_active' => true,
            ],
            [
                'code' => 'ITM-0014',
                'name' => 'Tissue Roll',
                'description' => 'Tissue roll 2 ply, isi 3 roll',
                'category' => 'Kebersihan',
                'unit' => 'pack',
                'default_vendor_id' => 4,
                'last_price' => 18000,
                'is_active' => true,
            ],
            // Item nonaktif
            [
                'code' => 'ITM-0015',
                'name' => 'Projector Epson',
                'description' => 'Projector Epson EB-X05, 3200 lumens',
                'category' => 'Elektronik',
                'unit' => 'unit',
                'default_vendor_id' => 5,
                'last_price' => 4500000,
                'is_active' => false,
            ],
        ];

        foreach ($items as $item) {
            Item::create($item);
        }
    }
}
