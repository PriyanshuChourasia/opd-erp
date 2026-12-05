<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Versioned API under /api/v1. All routes are stateless token-based
| (Sanctum bearer tokens) unless explicitly noted.
|
*/

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => config('app.name'),
        'environment' => app()->environment(),
    ]);
})->name('api.health');

// API v1 group — all endpoints below are prefixed with /api/v1.
require __DIR__.'/api/v1.php';
