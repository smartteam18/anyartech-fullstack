<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\HandleCors;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'jwt.validation' => \App\Http\Middleware\JwtValidationMiddleware::class,
        ]);
        $middleware->api(prepend: [
            HandleCors::class,
        ]);
        $middleware->api(append: [
            \App\Http\Middleware\ForceJsonResponse::class,
        ]);
        return $middleware;
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Illuminate\Database\Eloquent\ModelNotFoundException $e, $request) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan'
            ], 404);
        });
        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, $request) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        });
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\HttpException $e, $request) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage() ?: 'Terjadi kesalahan'
            ], $e->getStatusCode());
        });
        $exceptions->render(function (\Illuminate\Http\Client\ConnectionException $e, $request) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal terhubung ke Auth Service'
            ], 503);
        });
        return $exceptions;
    })
    ->create();
