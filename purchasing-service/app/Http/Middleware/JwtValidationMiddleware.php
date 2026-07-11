<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class JwtValidationMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Token tidak ditemukan'
            ], 401);
        }

        try {
            $response = Http::timeout(5)
                ->withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Accept' => 'application/json'
                ])
                ->post(env('AUTH_SERVICE_URL') . '/api/auth/validate-token');

            if (!$response->successful() || !$response->json('valid')) {
                return response()->json([
                    'success' => false,
                    'message' => $response->json('message', 'Token tidak valid')
                ], 401);
            }

            $user = $response->json('user');
            $request->merge(['auth_user' => $user]);

            $request->headers->set('X-User-Id', $user['id']);
            $request->headers->set('X-User-Role', $user['role']);
            $request->headers->set('X-User-Branch', $user['branch_id']);

            return $next($request);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service tidak tersedia: ' . $e->getMessage()
            ], 503);
        }
    }
}
