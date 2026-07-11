<?php
// employee-service/app/Http/Controllers/BranchController.php

namespace App\Http\Controllers;

use App\Models\Branch;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class BranchController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Branch::query();

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                      ->orWhere('code', 'LIKE', "%{$search}%");
                });
            }

            if ($request->has('is_active')) {
                $query->where('is_active', $request->is_active);
            }

            $branches = $query->with(['parent', 'children'])
                ->orderBy('created_at', 'desc')
                ->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $branches
            ]);
        } catch (\Exception $e) {
            Log::error('Branch index error: ' . $e->getMessage());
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
                'name' => 'required|string|max:100',
                'code' => 'required|string|max:20|unique:branches,code',
                'parent_id' => 'nullable|exists:branches,id',
                'address' => 'nullable|string',
                'is_active' => 'boolean',
            ]);

            $branch = Branch::create([
                'name' => $request->name,
                'code' => $request->code,
                'parent_id' => $request->parent_id,
                'address' => $request->address,
                'is_active' => $request->is_active ?? true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Cabang berhasil dibuat',
                'data' => $branch
            ], 201);
        } catch (\Exception $e) {
            Log::error('Branch store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat cabang: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $branch = Branch::with(['parent', 'children'])->find($id);

            if (!$branch) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $branch
            ]);
        } catch (\Exception $e) {
            Log::error('Branch show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $branch = Branch::find($id);

            if (!$branch) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak ditemukan'
                ], 404);
            }

            $request->validate([
                'name' => 'required|string|max:100',
                'code' => ['required', 'string', 'max:20', Rule::unique('branches', 'code')->ignore($id)],
                'parent_id' => 'nullable|exists:branches,id|not_in:' . $id,
                'address' => 'nullable|string',
                'is_active' => 'boolean',
            ]);

            $branch->update([
                'name' => $request->name,
                'code' => $request->code,
                'parent_id' => $request->parent_id,
                'address' => $request->address,
                'is_active' => $request->is_active ?? $branch->is_active,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Cabang berhasil diupdate',
                'data' => $branch
            ]);
        } catch (\Exception $e) {
            Log::error('Branch update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengupdate cabang: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $branch = Branch::find($id);

            if (!$branch) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak ditemukan'
                ], 404);
            }

            if ($branch->children()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak bisa dihapus karena memiliki cabang anak'
                ], 422);
            }

            if ($branch->employees()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak bisa dihapus karena memiliki karyawan'
                ], 422);
            }

            $branch->delete();

            return response()->json([
                'success' => true,
                'message' => 'Cabang berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            Log::error('Branch destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus cabang: ' . $e->getMessage()
            ], 500);
        }
    }

    // ============================================================
    // PUBLIC ENDPOINT UNTUK PURCHASING SERVICE
    // ============================================================
    public function getActiveBranches()
    {
        try {
            $branches = Branch::active()->with(['parent', 'children'])->get();

            return response()->json([
                'success' => true,
                'data' => $branches
            ]);
        } catch (\Exception $e) {
            Log::error('getActiveBranches error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil cabang aktif: ' . $e->getMessage()
            ], 500);
        }
    }
}
