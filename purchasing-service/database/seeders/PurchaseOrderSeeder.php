<?php
// purchasing-service/database/seeders/PurchaseOrderSeeder.php

namespace Database\Seeders;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Illuminate\Database\Seeder;

class PurchaseOrderSeeder extends Seeder
{
    public function run(): void
    {
        // Reset tables
        PurchaseOrderItem::query()->delete();
        PurchaseOrder::query()->delete();

        // PO 1 - Draft
        $po1 = PurchaseOrder::create([
            'po_number' => 'PO/BDG/2026/0001',
            'branch_id' => 2,
            'branch_name' => 'Cabang Bandung',
            'branch_code' => 'BDG',
            'vendor_id' => 1,
            'requested_by' => 3,
            'status' => 'draft',
            'tanggal_po' => '2026-07-01',
            'tanggal_dibutuhkan' => '2026-07-15',
            'total_amount' => 0,
            'catatan' => 'Pengadaan laptop untuk staff baru',
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po1->id,
            'item_id' => 1,
            'item_name' => 'Laptop HP Pavilion 14',
            'quantity' => 2,
            'unit' => 'unit',
            'unit_price' => 8500000,
            'subtotal' => 17000000,
        ]);

        $po1->update(['total_amount' => 17000000]);

        // PO 2 - Submitted
        $po2 = PurchaseOrder::create([
            'po_number' => 'PO/BDG/2026/0002',
            'branch_id' => 2,
            'branch_name' => 'Cabang Bandung',
            'branch_code' => 'BDG',
            'vendor_id' => 2,
            'requested_by' => 3,
            'status' => 'submitted',
            'tanggal_po' => '2026-07-02',
            'tanggal_dibutuhkan' => '2026-07-20',
            'total_amount' => 0,
            'catatan' => 'Pengadaan ATK untuk kebutuhan bulan Juli',
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po2->id,
            'item_id' => 5,
            'item_name' => 'Kertas A4 80gsm',
            'quantity' => 10,
            'unit' => 'rim',
            'unit_price' => 45000,
            'subtotal' => 450000,
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po2->id,
            'item_id' => 6,
            'item_name' => 'Buku Notes A5',
            'quantity' => 20,
            'unit' => 'pcs',
            'unit_price' => 15000,
            'subtotal' => 300000,
        ]);

        $po2->update(['total_amount' => 750000]);

        // PO 3 - Approved
        $po3 = PurchaseOrder::create([
            'po_number' => 'PO/GRT/2026/0001',
            'branch_id' => 3,
            'branch_name' => 'Cabang Garut',
            'branch_code' => 'GRT',
            'vendor_id' => 3,
            'requested_by' => 4,
            'status' => 'approved',
            'tanggal_po' => '2026-07-03',
            'tanggal_dibutuhkan' => '2026-07-25',
            'total_amount' => 0,
            'catatan' => 'Pengadaan furnitur untuk kantor baru',
            'approved_by' => 5,
            'approved_at' => now(),
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po3->id,
            'item_id' => 9,
            'item_name' => 'Meja Kerja Kayu',
            'quantity' => 5,
            'unit' => 'unit',
            'unit_price' => 1500000,
            'subtotal' => 7500000,
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po3->id,
            'item_id' => 10,
            'item_name' => 'Kursi Kantor',
            'quantity' => 5,
            'unit' => 'unit',
            'unit_price' => 850000,
            'subtotal' => 4250000,
        ]);

        $po3->update(['total_amount' => 11750000]);

        // PO 4 - Received
        $po4 = PurchaseOrder::create([
            'po_number' => 'PO/BDG/2026/0003',
            'branch_id' => 2,
            'branch_name' => 'Cabang Bandung',
            'branch_code' => 'BDG',
            'vendor_id' => 5,
            'requested_by' => 6,
            'status' => 'received',
            'tanggal_po' => '2026-07-04',
            'tanggal_dibutuhkan' => '2026-07-10',
            'tanggal_pengiriman' => '2026-07-09',
            'total_amount' => 0,
            'catatan' => 'Pengadaan monitor untuk ruang meeting',
            'approved_by' => 5,
            'approved_at' => now()->subDays(5),
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po4->id,
            'item_id' => 3,
            'item_name' => 'Monitor LED 24 Inch',
            'quantity' => 3,
            'unit' => 'unit',
            'unit_price' => 1800000,
            'subtotal' => 5400000,
        ]);

        $po4->update(['total_amount' => 5400000]);

        // Update last_price for items in received PO
        $item3 = \App\Models\Item::find(3);
        $item3->update(['last_price' => 1800000]);

        // PO 5 - Rejected
        $po5 = PurchaseOrder::create([
            'po_number' => 'PO/SKB/2026/0001',
            'branch_id' => 4,
            'branch_name' => 'Cabang Sukabumi',
            'branch_code' => 'SKB',
            'vendor_id' => 6,
            'requested_by' => 4,
            'status' => 'rejected',
            'tanggal_po' => '2026-07-05',
            'tanggal_dibutuhkan' => '2026-07-15',
            'total_amount' => 0,
            'catatan' => 'Pengadaan alat kebersihan',
            'rejection_reason' => 'Vendor sudah tidak aktif, silakan pilih vendor lain',
            'approved_by' => 5,
            'approved_at' => now()->subDays(3),
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po5->id,
            'item_id' => 12,
            'item_name' => 'Lap Kain Mikrofiber',
            'quantity' => 10,
            'unit' => 'pack',
            'unit_price' => 20000,
            'subtotal' => 200000,
        ]);

        $po5->update(['total_amount' => 200000]);

        // PO 6 - Cancelled
        $po6 = PurchaseOrder::create([
            'po_number' => 'PO/BDG/2026/0004',
            'branch_id' => 2,
            'branch_name' => 'Cabang Bandung',
            'branch_code' => 'BDG',
            'vendor_id' => 2,
            'requested_by' => 3,
            'status' => 'cancelled',
            'tanggal_po' => '2026-07-06',
            'tanggal_dibutuhkan' => '2026-07-20',
            'total_amount' => 0,
            'catatan' => 'Pengadaan pulpen dan map',
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po6->id,
            'item_id' => 7,
            'item_name' => 'Pulpen Standar',
            'quantity' => 5,
            'unit' => 'pack',
            'unit_price' => 25000,
            'subtotal' => 125000,
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po6->id,
            'item_id' => 8,
            'item_name' => 'Map Folder',
            'quantity' => 10,
            'unit' => 'pcs',
            'unit_price' => 5000,
            'subtotal' => 50000,
        ]);

        $po6->update(['total_amount' => 175000]);
    }
}
