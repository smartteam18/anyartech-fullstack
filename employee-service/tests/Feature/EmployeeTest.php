<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Employee;
use App\Models\Position;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_branch()
    {
        $branch = Branch::create([
            'name' => 'Test Branch',
            'code' => 'TST',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('branches', [
            'name' => 'Test Branch',
            'code' => 'TST',
        ]);
    }

    public function test_can_create_position()
    {
        $position = Position::create([
            'name' => 'Test Position',
            'level' => 1,
            'division' => 'IT',
        ]);

        $this->assertDatabaseHas('positions', [
            'name' => 'Test Position',
        ]);
    }

    public function test_can_create_employee()
    {
        $branch = Branch::create([
            'name' => 'Test Branch',
            'code' => 'TST',
            'is_active' => true,
        ]);

        $position = Position::create([
            'name' => 'Test Position',
            'level' => 1,
            'division' => 'IT',
        ]);

        $employee = Employee::create([
            'user_id' => 1,
            'nama_lengkap' => 'Test Employee',
            'nomor_induk_karyawan' => '2026.01.00001',
            'branch_id' => $branch->id,
            'position_id' => $position->id,
            'tanggal_gabung' => '2024-01-01',
            'tanggal_mulai_kontrak' => '2024-01-01',
            'status' => 'aktif',
        ]);

        $this->assertDatabaseHas('employees', [
            'nama_lengkap' => 'Test Employee',
        ]);
    }

    public function test_soft_delete_employee()
    {
        $branch = Branch::create([
            'name' => 'Test Branch',
            'code' => 'TST',
            'is_active' => true,
        ]);

        $position = Position::create([
            'name' => 'Test Position',
            'level' => 1,
            'division' => 'IT',
        ]);

        $employee = Employee::create([
            'user_id' => 1,
            'nama_lengkap' => 'Test Employee',
            'nomor_induk_karyawan' => '2026.01.00001',
            'branch_id' => $branch->id,
            'position_id' => $position->id,
            'tanggal_gabung' => '2024-01-01',
            'tanggal_mulai_kontrak' => '2024-01-01',
            'status' => 'aktif',
        ]);

        $employee->delete();

        $this->assertSoftDeleted('employees', [
            'id' => $employee->id,
        ]);
    }

    public function test_branch_hierarchy()
    {
        $parent = Branch::create([
            'name' => 'Parent Branch',
            'code' => 'PAR',
            'is_active' => true,
        ]);

        $child = Branch::create([
            'name' => 'Child Branch',
            'code' => 'CHD',
            'parent_id' => $parent->id,
            'is_active' => true,
        ]);

        $this->assertEquals($parent->id, $child->parent_id);
        $this->assertEquals(1, $parent->children()->count());
    }
}
