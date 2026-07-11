<?php

use App\Http\Controllers\VendorController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\PDFController;
use Illuminate\Support\Facades\Route;

Route::get('/purchase-orders/{id}/pdf', [PDFController::class, 'generatePO']);


Route::middleware(['jwt.validation'])->group(function () {
    // Vendors
    Route::get('/vendors', [VendorController::class, 'index']);
    Route::post('/vendors', [VendorController::class, 'store']);
    Route::get('/vendors/{id}', [VendorController::class, 'show']);
    Route::put('/vendors/{id}', [VendorController::class, 'update']);
    Route::delete('/vendors/{id}', [VendorController::class, 'destroy']);
    Route::get('/vendors/{id}/purchase-history', [VendorController::class, 'purchaseHistory']);

    // Items
    Route::get('/items', [ItemController::class, 'index']);
    Route::post('/items', [ItemController::class, 'store']);
    Route::get('/items/{id}', [ItemController::class, 'show']);
    Route::put('/items/{id}', [ItemController::class, 'update']);
    Route::delete('/items/{id}', [ItemController::class, 'destroy']);

    // Purchase Orders
    Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
    Route::post('/purchase-orders', [PurchaseOrderController::class, 'store']);
    Route::get('/purchase-orders/{id}', [PurchaseOrderController::class, 'show']);
    Route::put('/purchase-orders/{id}/items', [PurchaseOrderController::class, 'updateItems']);
    Route::patch('/purchase-orders/{id}/submit', [PurchaseOrderController::class, 'submit']);
    Route::patch('/purchase-orders/{id}/approve', [PurchaseOrderController::class, 'approve']);
    Route::patch('/purchase-orders/{id}/reject', [PurchaseOrderController::class, 'reject']);
    Route::patch('/purchase-orders/{id}/receive', [PurchaseOrderController::class, 'receive']);
    Route::patch('/purchase-orders/{id}/cancel', [PurchaseOrderController::class, 'cancel']);
    Route::get('/purchase-orders/dashboard', [PurchaseOrderController::class, 'dashboardStats']);

    // Get branches from Employee Service
    Route::get('/branches', [PurchaseOrderController::class, 'getBranches']);
});
