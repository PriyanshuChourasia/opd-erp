<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\PermissionController;
use App\Http\Controllers\Api\V1\RoleController;
use App\Http\Controllers\Api\V1\UserRoleController;
use App\Http\Controllers\Api\V1\UsersController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API v1 Routes
|--------------------------------------------------------------------------
|
| Prefix: /api/v1
|
*/

// Public auth endpoints (no authentication required)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::post('/refresh', [AuthController::class, 'refresh'])->middleware('auth:sanctum');
    Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// Protected API routes
Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    // Users
    Route::get('users', [UsersController::class, 'index']);
    Route::post('users', [UsersController::class, 'store']);
    Route::get('users/{id}', [UsersController::class, 'show']);
    Route::patch('users/{id}', [UsersController::class, 'update']);
    Route::delete('users/{id}', [UsersController::class, 'destroy']);
    Route::patch('users/{id}/status', [UsersController::class, 'changeStatus']);

    // Roles
    Route::get('roles', [RoleController::class, 'index'])->middleware('permission:roles.view');
    Route::post('roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
    Route::get('roles/{id}', [RoleController::class, 'show'])->middleware('permission:roles.view');
    Route::patch('roles/{id}', [RoleController::class, 'update'])->middleware('permission:roles.update');
    Route::delete('roles/{id}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete');
    Route::get('roles/{id}/permissions', [RoleController::class, 'permissions'])->middleware('permission:roles.view');
    Route::put('roles/{id}/permissions', [RoleController::class, 'syncPermissions'])->middleware('permission:roles.permissions.sync');

    // Permissions
    Route::get('permissions', [PermissionController::class, 'index'])->middleware('permission:permissions.view');
    Route::get('permissions/{id}', [PermissionController::class, 'show'])->middleware('permission:permissions.view');

    // User roles
    Route::get('users/{userId}/roles', [UserRoleController::class, 'roles'])->middleware('permission:users.roles.view');
    Route::put('users/{userId}/roles', [UserRoleController::class, 'syncRoles'])->middleware('permission:users.roles.sync');
});

// Health is also available under v1 for completeness
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => config('app.name'),
        'environment' => app()->environment(),
    ]);
})->name('api.v1.health');
