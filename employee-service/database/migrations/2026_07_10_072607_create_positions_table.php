<?php
// employee-service/database/migrations/2024_01_01_000001_create_positions_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('positions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->tinyInteger('level')->comment('1=Staff, 2=Supervisor, 3=Manager, 4=Direktur');
            $table->string('division', 100);
            $table->unsignedBigInteger('parent_position_id')->nullable();
            $table->unsignedBigInteger('branch_id')->nullable()->comment('null = global');
            $table->timestamps();

            $table->foreign('parent_position_id')->references('id')->on('positions')->onDelete('set null');
            $table->index('level');
            $table->index('division');
            $table->index('branch_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('positions');
    }
};
