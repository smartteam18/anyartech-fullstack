<?php
// purchasing-service/app/Models/Item.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'description',
        'category',
        'unit',
        'default_vendor_id',
        'last_price',
        'is_active',
    ];

    protected $casts = [
        'last_price' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    public function defaultVendor()
    {
        return $this->belongsTo(Vendor::class, 'default_vendor_id');
    }

    public function purchaseOrderItems()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }
}
