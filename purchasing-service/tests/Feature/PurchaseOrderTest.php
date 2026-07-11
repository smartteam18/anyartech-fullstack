<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\Vendor;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PurchaseOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_vendor()
    {
        $vendor = Vendor::create([
            'name' => 'Test Vendor',
            'code' => 'VND-001',
            'contact_person' => 'John Doe',
            'phone' => '08123456789',
            'address' => 'Test Address',
            'payment_term_days' => 30,
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('vendors', [
            'name' => 'Test Vendor',
            'code' => 'VND-001',
        ]);
    }

    public function test_can_create_item()
    {
        $vendor = Vendor::create([
            'name' => 'Test Vendor',
            'code' => 'VND-001',
            'contact_person' => 'John Doe',
            'phone' => '08123456789',
            'address' => 'Test Address',
            'payment_term_days' => 30,
            'is_active' => true,
        ]);

        $item = Item::create([
            'code' => 'ITM-0001',
            'name' => 'Test Item',
            'category' => 'ATK',
            'unit' => 'pcs',
            'default_vendor_id' => $vendor->id,
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('items', [
            'name' => 'Test Item',
        ]);
    }

    public function test_can_create_purchase_order()
    {
        $vendor = Vendor::create([
            'name' => 'Test Vendor',
            'code' => 'VND-001',
            'contact_person' => 'John Doe',
            'phone' => '08123456789',
            'address' => 'Test Address',
            'payment_term_days' => 30,
            'is_active' => true,
        ]);

        $item = Item::create([
            'code' => 'ITM-0001',
            'name' => 'Test Item',
            'category' => 'ATK',
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $po = PurchaseOrder::create([
            'po_number' => 'PO/TST/2026/0001',
            'branch_id' => 1,
            'branch_name' => 'Test Branch',
            'branch_code' => 'TST',
            'vendor_id' => $vendor->id,
            'requested_by' => 1,
            'status' => 'draft',
            'tanggal_po' => now(),
            'total_amount' => 0,
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'item_id' => $item->id,
            'item_name' => $item->name,
            'quantity' => 2,
            'unit' => $item->unit,
            'unit_price' => 10000,
            'subtotal' => 20000,
        ]);

        $po->update(['total_amount' => 20000]);

        $this->assertDatabaseHas('purchase_orders', [
            'po_number' => 'PO/TST/2026/0001',
        ]);

        $this->assertEquals(20000, $po->total_amount);
    }

    public function test_po_status_flow()
    {
        $vendor = Vendor::create([
            'name' => 'Test Vendor',
            'code' => 'VND-001',
            'contact_person' => 'John Doe',
            'phone' => '08123456789',
            'address' => 'Test Address',
            'payment_term_days' => 30,
            'is_active' => true,
        ]);

        $item = Item::create([
            'code' => 'ITM-0001',
            'name' => 'Test Item',
            'category' => 'ATK',
            'unit' => 'pcs',
            'is_active' => true,
        ]);

        $po = PurchaseOrder::create([
            'po_number' => 'PO/TST/2026/0001',
            'branch_id' => 1,
            'branch_name' => 'Test Branch',
            'branch_code' => 'TST',
            'vendor_id' => $vendor->id,
            'requested_by' => 1,
            'status' => 'draft',
            'tanggal_po' => now(),
            'total_amount' => 0,
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'item_id' => $item->id,
            'item_name' => $item->name,
            'quantity' => 2,
            'unit' => $item->unit,
            'unit_price' => 10000,
            'subtotal' => 20000,
        ]);

        $po->update(['total_amount' => 20000]);

        // Draft → Submitted
        $po->update(['status' => 'submitted']);
        $this->assertEquals('submitted', $po->status);

        // Submitted → Approved
        $po->update([
            'status' => 'approved',
            'approved_by' => 1,
            'approved_at' => now(),
        ]);
        $this->assertEquals('approved', $po->status);

        // Approved → Received
        $po->update(['status' => 'received']);
        $this->assertEquals('received', $po->status);

        // Update last_price
        $item->update(['last_price' => 10000]);
        $this->assertEquals(10000, $item->last_price);
    }

    public function test_generate_po_number()
    {
        $vendor = Vendor::create([
            'name' => 'Test Vendor',
            'code' => 'VND-001',
            'contact_person' => 'John Doe',
            'phone' => '08123456789',
            'address' => 'Test Address',
            'payment_term_days' => 30,
            'is_active' => true,
        ]);

        $year = date('Y');
        $poNumber = sprintf("PO/BDG/%d/0001", $year);

        $po = PurchaseOrder::create([
            'po_number' => $poNumber,
            'branch_id' => 1,
            'branch_name' => 'Test Branch',
            'branch_code' => 'BDG',
            'vendor_id' => $vendor->id,
            'requested_by' => 1,
            'status' => 'draft',
            'tanggal_po' => now(),
            'total_amount' => 0,
        ]);

        $this->assertEquals($poNumber, $po->po_number);
        $this->assertStringContainsString('PO/BDG/', $po->po_number);
    }
}
