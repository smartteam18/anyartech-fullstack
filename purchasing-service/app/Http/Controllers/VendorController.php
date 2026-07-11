<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

class VendorController extends Controller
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
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $query = Vendor::query();

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                      ->orWhere('code', 'LIKE', "%{$search}%");
                });
            }

            if ($request->filled('is_active')) {
                $query->where('is_active', $request->is_active);
            }

            $vendors = $query->orderBy('created_at', 'desc')->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $vendors
            ]);
        } catch (\Exception $e) {
            Log::error('Vendor index error: ' . $e->getMessage());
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
                'name' => 'required|string|max:150',
                'code' => 'required|string|max:30|unique:vendors,code',
                'contact_person' => 'required|string|max:100',
                'phone' => 'required|string|max:30',
                'email' => 'nullable|email|max:150',
                'address' => 'required|string',
                'npwp' => 'nullable|string|max:30',
                'payment_term_days' => 'required|integer|min:0',
                'is_active' => 'boolean',
            ]);

            $vendor = Vendor::create([
                'name' => $request->name,
                'code' => $request->code,
                'contact_person' => $request->contact_person,
                'phone' => $request->phone,
                'email' => $request->email,
                'address' => $request->address,
                'npwp' => $request->npwp,
                'payment_term_days' => $request->payment_term_days,
                'is_active' => $request->is_active ?? true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Vendor berhasil dibuat',
                'data' => $vendor
            ], 201);
        } catch (\Exception $e) {
            Log::error('Vendor store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat vendor: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $vendor = Vendor::find($id);

            if (!$vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $vendor
            ]);
        } catch (\Exception $e) {
            Log::error('Vendor show error: ' . $e->getMessage());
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

            $vendor = Vendor::find($id);

            if (!$vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor tidak ditemukan'
                ], 404);
            }

            $request->validate([
                'name' => 'required|string|max:150',
                'code' => ['required', 'string', 'max:30', Rule::unique('vendors', 'code')->ignore($id)],
                'contact_person' => 'required|string|max:100',
                'phone' => 'required|string|max:30',
                'email' => 'nullable|email|max:150',
                'address' => 'required|string',
                'npwp' => 'nullable|string|max:30',
                'payment_term_days' => 'required|integer|min:0',
                'is_active' => 'boolean',
            ]);

            $vendor->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Vendor berhasil diupdate',
                'data' => $vendor
            ]);
        } catch (\Exception $e) {
            Log::error('Vendor update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengupdate vendor: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $vendor = Vendor::find($id);

            if (!$vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor tidak ditemukan'
                ], 404);
            }

            if ($vendor->purchaseOrders()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor tidak bisa dihapus karena memiliki purchase order'
                ], 422);
            }

            $vendor->delete();

            return response()->json([
                'success' => true,
                'message' => 'Vendor berhasil dihapus'
            ]);
        } catch (\Exception $e) {
            Log::error('Vendor destroy error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus vendor: ' . $e->getMessage()
            ], 500);
        }
    }

    public function purchaseHistory($id)
    {
        try {
            $vendor = Vendor::find($id);

            if (!$vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor tidak ditemukan'
                ], 404);
            }

            $purchaseOrders = $vendor->purchaseOrders()
                ->with(['items', 'items.item'])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'vendor' => $vendor,
                    'purchase_orders' => $purchaseOrders
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Vendor purchaseHistory error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }
}
