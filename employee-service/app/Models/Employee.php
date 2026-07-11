<?php
// employee-service/app/Models/Employee.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'nama_lengkap',
        'nomor_induk_karyawan',
        'alamat',
        'branch_id',
        'position_id',
        'tanggal_gabung',
        'tanggal_mulai_kontrak',
        'tanggal_akhir_kontrak',
        'status',
    ];

    protected $casts = [
        'tanggal_gabung' => 'date',
        'tanggal_mulai_kontrak' => 'date',
        'tanggal_akhir_kontrak' => 'date',
    ];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function position()
    {
        return $this->belongsTo(Position::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'aktif');
    }

    public function scopeByBranch($query, $branchId)
    {
        return $query->where('branch_id', $branchId);
    }

    public function getOrgTree()
    {
        $position = $this->position;
        $tree = [];

        if ($position) {
            $hierarchy = $position->getFullHierarchy();
            foreach ($hierarchy as $pos) {
                $tree[] = [
                    'position' => $pos,
                    'employees' => $pos->employees()->where('branch_id', $this->branch_id)->get()
                ];
            }
        }

        return $tree;
    }
}
