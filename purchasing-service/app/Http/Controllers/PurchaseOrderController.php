<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Item;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class PurchaseOrderController extends Controller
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

    private function getBranchesFromEmployeeService()
    {
        $cacheKey = 'branches_active';
        $cacheTTL = 3600; // 1 jam

        if (Cache::has($cacheKey)) {
            Log::info('✅ Branches from Redis cache');
            return Cache::get($cacheKey);
        }

        try {
            $url = env('EMPLOYEE_SERVICE_URL') . '/api/branches/active';
            $response = Http::timeout(10)->get($url);

            if ($response->successful()) {
                $data = $response->json()['data'] ?? [];
                Cache::put($cacheKey, $data, $cacheTTL);
                Log::info('✅ Branches cached in Redis');
                return $data;
            }

            Log::error('❌ Branches request failed: ' . $response->body());
            return [];
        } catch (\Exception $e) {
            Log::error('❌ getBranchesFromEmployeeService error: ' . $e->getMessage());
            return [];
        }
    }

    private function generatePONumber($branchCode)
    {
        $year = date('Y');
        $lastPO = PurchaseOrder::whereYear('created_at', $year)
            ->orderBy('id', 'desc')
            ->first();

        $sequence = $lastPO ? intval(substr($lastPO->po_number, -4)) + 1 : 1;
        return sprintf("PO/%s/%d/%04d", strtoupper($branchCode), $year, $sequence);
    }

    public function index(Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $query = PurchaseOrder::query()->with(['vendor', 'items']);

            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            if ($request->filled('branch_id')) {
                $query->where('branch_id', $request->branch_id);
            }

            if ($request->filled('vendor_id')) {
                $query->where('vendor_id', $request->vendor_id);
            }

            if ($request->filled('date_from')) {
                $query->whereDate('created_at', '>=', $request->date_from);
            }
            if ($request->filled('date_to')) {
                $query->whereDate('created_at', '<=', $request->date_to);
            }

            $role = $authUser['role'];
            if ($role === 'staff_purchasing' || $role === 'admin_cabang') {
                if ($authUser['branch_id']) {
                    $query->where('branch_id', $authUser['branch_id']);
                }
            }

            $purchaseOrders = $query->orderBy('created_at', 'desc')->paginate(10);

            return response()->json([
                'success' => true,
                'data' => $purchaseOrders
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder index error: ' . $e->getMessage());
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
                'branch_id' => 'required|integer',
                'vendor_id' => 'required|exists:vendors,id',
                'tanggal_dibutuhkan' => 'nullable|date',
                'catatan' => 'nullable|string',
                'items' => 'required|array|min:1',
                'items.*.item_id' => 'required|exists:items,id',
                'items.*.quantity' => 'required|numeric|min:0.01',
                'items.*.unit_price' => 'required|numeric|min:0',
                'items.*.notes' => 'nullable|string',
            ]);

            $branches = $this->getBranchesFromEmployeeService();
            $branch = collect($branches)->firstWhere('id', $request->branch_id);

            if (!$branch) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cabang tidak ditemukan'
                ], 404);
            }

            $poNumber = $this->generatePONumber($branch['code']);

            $purchaseOrder = PurchaseOrder::create([
                'po_number' => $poNumber,
                'branch_id' => $branch['id'],
                'branch_name' => $branch['name'],
                'branch_code' => $branch['code'],
                'vendor_id' => $request->vendor_id,
                'requested_by' => $authUser['id'],
                'status' => 'draft',
                'tanggal_po' => now(),
                'tanggal_dibutuhkan' => $request->tanggal_dibutuhkan,
                'catatan' => $request->catatan,
                'total_amount' => 0,
            ]);

            $totalAmount = 0;
            foreach ($request->items as $itemData) {
                $item = Item::find($itemData['item_id']);
                $subtotal = $itemData['quantity'] * $itemData['unit_price'];
                $totalAmount += $subtotal;

                PurchaseOrderItem::create([
                    'purchase_order_id' => $purchaseOrder->id,
                    'item_id' => $itemData['item_id'],
                    'item_name' => $item->name,
                    'quantity' => $itemData['quantity'],
                    'unit' => $item->unit,
                    'unit_price' => $itemData['unit_price'],
                    'subtotal' => $subtotal,
                    'notes' => $itemData['notes'] ?? null,
                ]);
            }

            $purchaseOrder->update(['total_amount' => $totalAmount]);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil dibuat',
                'data' => $purchaseOrder->load('items')
            ], 201);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder store error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat PO: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $purchaseOrder = PurchaseOrder::with(['vendor', 'items', 'items.item'])->find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder show error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function updateItems(Request $request, $id)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if ($purchaseOrder->status !== 'draft') {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat diedit karena status: ' . $purchaseOrder->status
                ], 422);
            }

            $role = $authUser['role'];
            if ($role === 'staff_purchasing' || $role === 'admin_cabang') {
                if ($purchaseOrder->branch_id != $authUser['branch_id']) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Anda hanya bisa mengedit PO cabang sendiri'
                    ], 403);
                }
            }

            $request->validate([
                'items' => 'required|array|min:1',
                'items.*.id' => 'nullable|exists:purchase_order_items,id',
                'items.*.item_id' => 'required|exists:items,id',
                'items.*.quantity' => 'required|numeric|min:0.01',
                'items.*.unit_price' => 'required|numeric|min:0',
                'items.*.notes' => 'nullable|string',
            ]);

            $existingIds = collect($request->items)->pluck('id')->filter();
            $purchaseOrder->items()->whereNotIn('id', $existingIds)->delete();

            $totalAmount = 0;
            foreach ($request->items as $itemData) {
                $item = Item::find($itemData['item_id']);
                $subtotal = $itemData['quantity'] * $itemData['unit_price'];
                $totalAmount += $subtotal;

                if (isset($itemData['id'])) {
                    $poItem = PurchaseOrderItem::find($itemData['id']);
                    if ($poItem) {
                        $poItem->update([
                            'item_id' => $itemData['item_id'],
                            'item_name' => $item->name,
                            'quantity' => $itemData['quantity'],
                            'unit' => $item->unit,
                            'unit_price' => $itemData['unit_price'],
                            'subtotal' => $subtotal,
                            'notes' => $itemData['notes'] ?? null,
                        ]);
                    }
                } else {
                    PurchaseOrderItem::create([
                        'purchase_order_id' => $purchaseOrder->id,
                        'item_id' => $itemData['item_id'],
                        'item_name' => $item->name,
                        'quantity' => $itemData['quantity'],
                        'unit' => $item->unit,
                        'unit_price' => $itemData['unit_price'],
                        'subtotal' => $subtotal,
                        'notes' => $itemData['notes'] ?? null,
                    ]);
                }
            }

            $purchaseOrder->update(['total_amount' => $totalAmount]);

            return response()->json([
                'success' => true,
                'message' => 'Items berhasil diupdate',
                'data' => $purchaseOrder->load('items')
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder updateItems error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function submit($id, Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if ($purchaseOrder->status !== 'draft') {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat disubmit'
                ], 422);
            }

            $role = $authUser['role'];
            if ($role === 'staff_purchasing' || $role === 'admin_cabang') {
                if ($purchaseOrder->branch_id != $authUser['branch_id']) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Anda hanya bisa submit PO cabang sendiri'
                    ], 403);
                }
            }

            if ($purchaseOrder->items()->count() === 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'PO tidak memiliki item'
                ], 422);
            }

            $purchaseOrder->update(['status' => 'submitted']);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil disubmit',
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder submit error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function approve($id, Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            if ($authUser['role'] !== 'admin_purchasing' && $authUser['role'] !== 'superadmin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Hanya admin purchasing yang dapat approve'
                ], 403);
            }

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if ($purchaseOrder->status !== 'submitted') {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat diapprove'
                ], 422);
            }

            $purchaseOrder->update([
                'status' => 'approved',
                'approved_by' => $authUser['id'],
                'approved_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil diapprove',
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder approve error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function reject($id, Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            if ($authUser['role'] !== 'admin_purchasing' && $authUser['role'] !== 'superadmin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Hanya admin purchasing yang dapat reject'
                ], 403);
            }

            $request->validate([
                'rejection_reason' => 'required|string|min:5'
            ]);

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if ($purchaseOrder->status !== 'submitted') {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat direject'
                ], 422);
            }

            $purchaseOrder->update([
                'status' => 'rejected',
                'rejection_reason' => $request->rejection_reason,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil direject',
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder reject error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function receive($id, Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if ($purchaseOrder->status !== 'approved') {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat direceive'
                ], 422);
            }

            $role = $authUser['role'];
            if ($role === 'staff_purchasing' || $role === 'admin_cabang') {
                if ($purchaseOrder->branch_id != $authUser['branch_id']) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Anda hanya bisa receive PO cabang sendiri'
                    ], 403);
                }
            }

            foreach ($purchaseOrder->items as $item) {
                $itemModel = Item::find($item->item_id);
                if ($itemModel) {
                    $itemModel->update(['last_price' => $item->unit_price]);
                }
            }

            $purchaseOrder->update([
                'status' => 'received',
                'tanggal_pengiriman' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil direceive',
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder receive error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function cancel($id, Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $purchaseOrder = PurchaseOrder::find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            if (!in_array($purchaseOrder->status, ['draft', 'submitted'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak dapat dibatalkan'
                ], 422);
            }

            $role = $authUser['role'];
            if ($role === 'staff_purchasing' || $role === 'admin_cabang') {
                if ($purchaseOrder->branch_id != $authUser['branch_id']) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Anda hanya bisa cancel PO cabang sendiri'
                    ], 403);
                }
            }

            $purchaseOrder->update(['status' => 'cancelled']);

            return response()->json([
                'success' => true,
                'message' => 'Purchase Order berhasil dibatalkan',
                'data' => $purchaseOrder
            ]);
        } catch (\Exception $e) {
            Log::error('PurchaseOrder cancel error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getBranches(Request $request)
    {
        try {
            $authUser = $this->validateToken($request);
            if ($authUser instanceof \Illuminate\Http\JsonResponse) {
                return $authUser;
            }

            $branches = $this->getBranchesFromEmployeeService();

            return response()->json([
                'success' => true,
                'data' => $branches
            ]);
        } catch (\Exception $e) {
            Log::error('getBranches error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil cabang: ' . $e->getMessage()
            ], 500);
        }
    }
}
