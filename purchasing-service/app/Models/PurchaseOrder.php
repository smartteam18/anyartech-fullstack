<?php
// purchasing-service/app/Models/PurchaseOrder.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'po_number',
        'branch_id',
        'branch_name',
        'branch_code',
        'vendor_id',
        'requested_by',
        'status',
        'tanggal_po',
        'tanggal_dibutuhkan',
        'tanggal_pengiriman',
        'total_amount',
        'catatan',
        'rejection_reason',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'tanggal_po' => 'date',
        'tanggal_dibutuhkan' => 'date',
        'tanggal_pengiriman' => 'date',
        'total_amount' => 'decimal:2',
        'approved_at' => 'datetime',
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByBranch($query, $branchId)
    {
        return $query->where('branch_id', $branchId);
    }

    public function scopeByVendor($query, $vendorId)
    {
        return $query->where('vendor_id', $vendorId);
    }

    public function canEdit()
    {
        return $this->status === 'draft';
    }

    public function canSubmit()
    {
        return $this->status === 'draft';
    }

    public function canApprove()
    {
        return $this->status === 'submitted';
    }

    public function canReject()
    {
        return $this->status === 'submitted';
    }

    public function canReceive()
    {
        return $this->status === 'approved';
    }

    public function canCancel()
    {
        return in_array($this->status, ['draft', 'submitted']);
    }
}
