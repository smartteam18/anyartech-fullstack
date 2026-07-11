<?php
// auth-service/routes/api.php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/refresh', [AuthController::class, 'refresh']);

Route::post('/auth/validate-token', [AuthController::class, 'validateToken']);

// Protected routes with JWT
Route::middleware(['jwt.auth'])->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // User management (Superadmin only)
    Route::get('/auth/users', [AuthController::class, 'index']);
    Route::post('/auth/users', [AuthController::class, 'store']);
    Route::get('/auth/users/{id}', [AuthController::class, 'show']);
    Route::put('/auth/users/{id}', [AuthController::class, 'update']);
    Route::patch('/auth/users/{id}/toggle-active', [AuthController::class, 'toggleActive']);
});
