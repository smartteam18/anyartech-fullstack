<?php
// employee-service/app/Http/Controllers/PositionController.php

namespace App\Http\Controllers;

use App\Models\Position;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class PositionController extends Controller
{
    public function index(Request $request)
    {
        try {
            $query = Position::query();

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where('name', 'LIKE', "%{$search}%");
            }

            if ($request->filled('division')) {
                $query->where('division', $request->division);
            }

            if ($request->filled('level')) {
                $query->where('level', $request->level);
            }

            if ($request->filled('branch_id')) {
                $query->where('branch_id', $request->branch_id);
            }

            $positions = $query->with(['parent', 'children', 'branch'])
                ->orderBy('level', 'asc')
                ->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $positions
            ]);
        } catch (\Exception $e) {
            Log::error('Position index error: ' . $e->getMessage());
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
                'level' => 'required|integer|in:1,2,3,4',
                'division' => 'required|string|max:100',
                'parent_position_id' => 'nullable|exists:positions,id',
                'branch_id' => 'nullable|exists:branches,id',
            ]);

            $position = Position::create($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Jabatan berhasil dibuat',
                'data' => $position
            ], 201);
        } catch (\Exception $e) {
            Log::error('Position store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat jabatan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $position = Position::with(['parent', 'children', 'branch'])->find($id);

            if (!$position) {
                return response()->json([
                    'success' => false,
                    'message' => 'Jabatan tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $position
            ]);
        } catch (\Exception $e) {
            Log::error('Position show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $position = Position::find($id);

            if (!$position) {
                return response()->json([
                    'success' => false,
                    'message' => 'Jabatan tidak ditemukan'
                ], 404);
            }

            $request->validate([
                'name' => 'required|string|max:100',
                'level' => 'required|integer|in:1,2,3,4',
                'division' => 'required|string|max:100',
                'parent_position_id' => 'nullable|exists:positions,id|not_in:' . $id,
                'branch_id' => 'nullable|exists:branches,id',
            ]);

            $position->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Jabatan berhasil diupdate',
                'data' => $position
            ]);
        } catch (\Exception $e) {
            Log::error('Position update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengupdate jabatan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $position = Position::find($id);

            if (!$position) {
                return response()->json([
                    'success' => false,
                    'message' => 'Jabatan tidak ditemukan'
                ], 404);
            }

            if ($position->children()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Jabatan tidak bisa dihapus karena memiliki jabatan bawahan'
                ], 422);
            }

            if ($position->employees()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Jabatan tidak bisa dihapus karena memiliki karyawan'
                ], 422);
            }

            $position->delete();

            return response()->json([
                'success' => true,
                'message' => 'Jabatan berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            Log::error('Position destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus jabatan: ' . $e->getMessage()
            ], 500);
        }
    }
}
