<?php

namespace App\Http\Controllers;

use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class ItemController extends Controller
{
    private function validateToken($request)
    {
        $authUser = $request->get('auth_user');
        if (!$authUser) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }
        return $authUser;
    }

    public function index(Request $request)
    {
        try {
            // Validasi token dari middleware
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $query = Item::query()->with('defaultVendor');

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                      ->orWhere('code', 'LIKE', "%{$search}%");
                });
            }

            if ($request->filled('category')) {
                $query->where('category', $request->category);
            }

            if ($request->filled('is_active')) {
                $query->where('is_active', $request->is_active);
            }

            $items = $query->orderBy('created_at', 'desc')->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $items
            ]);
        } catch (\Exception $e) {
            Log::error('Item index error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $request->validate([
                'code' => 'required|string|max:50|unique:items,code',
                'name' => 'required|string|max:200',
                'description' => 'nullable|string',
                'category' => 'required|string|max:100',
                'unit' => 'required|string|max:30',
                'default_vendor_id' => 'nullable|exists:vendors,id',
                'is_active' => 'boolean',
            ]);

            $item = Item::create([
                'code' => $request->code,
                'name' => $request->name,
                'description' => $request->description,
                'category' => $request->category,
                'unit' => $request->unit,
                'default_vendor_id' => $request->default_vendor_id,
                'is_active' => $request->is_active ?? true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Item berhasil dibuat',
                'data' => $item
            ], 201);
        } catch (\Exception $e) {
            Log::error('Item store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat item: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $item = Item::with('defaultVendor')->find($id);

            if (!$item) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $item
            ]);
        } catch (\Exception $e) {
            Log::error('Item show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $item = Item::find($id);

            if (!$item) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item tidak ditemukan'
                ], 404);
            }

            $request->validate([
                'code' => ['required', 'string', 'max:50', Rule::unique('items', 'code')->ignore($id)],
                'name' => 'required|string|max:200',
                'description' => 'nullable|string',
                'category' => 'required|string|max:100',
                'unit' => 'required|string|max:30',
                'default_vendor_id' => 'nullable|exists:vendors,id',
                'is_active' => 'boolean',
            ]);

            $item->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Item berhasil diupdate',
                'data' => $item
            ]);
        } catch (\Exception $e) {
            Log::error('Item update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengupdate item: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $item = Item::find($id);

            if (!$item) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item tidak ditemukan'
                ], 404);
            }

            if ($item->purchaseOrderItems()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Item tidak bisa dihapus karena sudah digunakan dalam purchase order'
                ], 422);
            }

            $item->delete();

            return response()->json([
                'success' => true,
                'message' => 'Item berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            Log::error('Item destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus item: ' . $e->getMessage()
            ], 500);
        }
    }
}
