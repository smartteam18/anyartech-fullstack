<?php
// auth-service/app/Models/User.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'branch_id',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'role' => $this->role,
            'branch_id' => $this->branch_id,
            'name' => $this->name,
            'email' => $this->email,
            'is_active' => $this->is_active,
        ];
    }

    public function refreshTokens()
    {
        return $this->hasMany(RefreshToken::class);
    }

    public function isSuperAdmin()
    {
        return $this->role === 'superadmin';
    }

    public function isAdminPurchasing()
    {
        return $this->role === 'admin_purchasing';
    }

    public function isStaffPurchasing()
    {
        return $this->role === 'staff_purchasing';
    }

    public function isAdminCabang()
    {
        return $this->role === 'admin_cabang';
    }

    public function isAdminHRD()
    {
        return $this->role === 'admin_hrd';
    }
}
