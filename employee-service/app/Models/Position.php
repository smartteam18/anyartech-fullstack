<?php
// employee-service/app/Models/Position.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Position extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'level',
        'division',
        'parent_position_id',
        'branch_id',
    ];

    protected $casts = [
        'level' => 'integer',
    ];

    public function parent()
    {
        return $this->belongsTo(Position::class, 'parent_position_id');
    }

    public function children()
    {
        return $this->hasMany(Position::class, 'parent_position_id');
    }

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function employees()
    {
        return $this->hasMany(Employee::class);
    }

    public function scopeGlobal($query)
    {
        return $query->whereNull('branch_id');
    }

    public function scopeByBranch($query, $branchId)
    {
        return $query->where('branch_id', $branchId);
    }

    public function getFullHierarchy()
    {
        $hierarchy = [];
        $current = $this;

        while ($current) {
            $hierarchy[] = $current;
            $current = $current->parent;
        }

        return array_reverse($hierarchy);
    }
}
