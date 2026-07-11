<?php
// employee-service/database/migrations/2024_01_01_000002_create_employees_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('nama_lengkap', 150);
            $table->string('nomor_induk_karyawan', 30)->unique();
            $table->text('alamat')->nullable();
            $table->unsignedBigInteger('branch_id');
            $table->unsignedBigInteger('position_id');
            $table->date('tanggal_gabung');
            $table->date('tanggal_mulai_kontrak');
            $table->date('tanggal_akhir_kontrak')->nullable();
            $table->enum('status', ['aktif', 'nonaktif', 'kontrak_berakhir'])->default('aktif');
            $table->softDeletes();
            $table->timestamps();

            $table->foreign('branch_id')->references('id')->on('branches');
            $table->foreign('position_id')->references('id')->on('positions');
            $table->index('user_id');
            $table->index('nomor_induk_karyawan');
            $table->index('status');
            $table->index('branch_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
