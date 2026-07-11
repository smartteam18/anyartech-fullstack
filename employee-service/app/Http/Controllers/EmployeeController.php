<?php
// employee-service/app/Http/Controllers/EmployeeController.php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Employee::query()->with(['branch', 'position']);

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('nama_lengkap', 'LIKE', "%{$search}%")
                      ->orWhere('nomor_induk_karyawan', 'LIKE', "%{$search}%");
                });
            }

            if ($request->filled('branch_id')) {
                $query->where('branch_id', $request->branch_id);
            }

            if ($request->filled('division')) {
                $query->whereHas('position', function($q) use ($request) {
                    $q->where('division', $request->division);
                });
            }

            if ($request->filled('level')) {
                $query->whereHas('position', function($q) use ($request) {
                    $q->where('level', $request->level);
                });
            }

            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            $employees = $query->orderBy('created_at', 'desc')->paginate(15);

            return response()->json([
                'success' => true,
                'data' => $employees
            ]);
        } catch (\Exception $e) {
            Log::error('Employee index error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $request->validate([
                'user_id' => 'required|integer',
                'nama_lengkap' => 'required|string|max:150',
                'alamat' => 'nullable|string',
                'branch_id' => 'required|exists:branches,id',
                'position_id' => 'required|exists:positions,id',
                'tanggal_gabung' => 'required|date',
                'tanggal_mulai_kontrak' => 'required|date',
                'tanggal_akhir_kontrak' => 'nullable|date|after:tanggal_mulai_kontrak',
                'status' => ['required', Rule::in(['aktif', 'nonaktif', 'kontrak_berakhir'])],
            ]);

            // Generate NIK
            $year = date('Y');
            $month = date('m');
            $lastEmployee = Employee::whereYear('created_at', $year)
                ->orderBy('id', 'desc')
                ->first();

            $sequence = $lastEmployee ? intval(substr($lastEmployee->nomor_induk_karyawan, -5)) + 1 : 1;
            $nomor_induk_karyawan = sprintf("%d.%d.%05d", $year, $month, $sequence);

            $employee = Employee::create([
                'user_id' => $request->user_id,
                'nama_lengkap' => $request->nama_lengkap,
                'nomor_induk_karyawan' => $nomor_induk_karyawan,
                'alamat' => $request->alamat,
                'branch_id' => $request->branch_id,
                'position_id' => $request->position_id,
                'tanggal_gabung' => $request->tanggal_gabung,
                'tanggal_mulai_kontrak' => $request->tanggal_mulai_kontrak,
                'tanggal_akhir_kontrak' => $request->tanggal_akhir_kontrak,
                'status' => $request->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Karyawan berhasil dibuat',
                'data' => $employee
            ], 201);
        } catch (\Exception $e) {
            Log::error('Employee store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat karyawan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $employee = Employee::with(['branch', 'position', 'position.parent'])->find($id);

            if (!$employee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Karyawan tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $employee
            ]);
        } catch (\Exception $e) {
            Log::error('Employee show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $employee = Employee::find($id);

            if (!$employee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Karyawan tidak ditemukan'
                ], 404);
            }

            $request->validate([
                'nama_lengkap' => 'required|string|max:150',
                'alamat' => 'nullable|string',
                'branch_id' => 'required|exists:branches,id',
                'position_id' => 'required|exists:positions,id',
                'tanggal_gabung' => 'required|date',
                'tanggal_mulai_kontrak' => 'required|date',
                'tanggal_akhir_kontrak' => 'nullable|date|after:tanggal_mulai_kontrak',
                'status' => ['required', Rule::in(['aktif', 'nonaktif', 'kontrak_berakhir'])],
            ]);

            $employee->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Karyawan berhasil diupdate',
                'data' => $employee
            ]);
        } catch (\Exception $e) {
            Log::error('Employee update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengupdate karyawan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $employee = Employee::find($id);

            if (!$employee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Karyawan tidak ditemukan'
                ], 404);
            }

            $employee->delete();

            return response()->json([
                'success' => true,
                'message' => 'Karyawan berhasil dihapus (soft delete)'
            ]);
        } catch (\Exception $e) {
            Log::error('Employee destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus karyawan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getOrgTree($id)
    {
        try {
            $employee = Employee::find($id);

            if (!$employee) {
                return response()->json([
                    'success' => false,
                    'message' => 'Karyawan tidak ditemukan'
                ], 404);
            }

            $tree = $employee->getOrgTree();

            return response()->json([
                'success' => true,
                'data' => [
                    'employee' => $employee,
                    'org_tree' => $tree
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('getOrgTree error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getContractExpiring()
    {
        try {
            $employees = Employee::where('status', 'aktif')
                ->whereNotNull('tanggal_akhir_kontrak')
                ->where('tanggal_akhir_kontrak', '<=', now()->addDays(30))
                ->where('tanggal_akhir_kontrak', '>=', now())
                ->with(['branch', 'position'])
                ->get();

            return response()->json([
                'success' => true,
                'data' => $employees
            ]);
        } catch (\Exception $e) {
            Log::error('getContractExpiring error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }
}
