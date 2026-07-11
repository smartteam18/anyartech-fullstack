<?php
// auth-service/database/migrations/2024_01_01_000000_create_users_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('email', 150)->unique();
            $table->string('password', 255);
            $table->enum('role', [
                'superadmin',
                'admin_hrd',
                'admin_cabang',
                'karyawan',
                'admin_purchasing',
                'staff_purchasing'
            ])->default('karyawan');
            $table->unsignedBigInteger('branch_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->rememberToken();
            $table->timestamps();

            $table->index('email');
            $table->index('role');
            $table->index('branch_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
