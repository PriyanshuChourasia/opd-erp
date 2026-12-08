<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Documents\DocumentCategoryController;
use App\Http\Controllers\Api\V1\Documents\DocumentController;
use App\Http\Controllers\Api\V1\Documents\DocumentStorageController;
use App\Http\Controllers\Api\V1\PermissionController;
use App\Http\Controllers\Api\V1\RoleController;
use App\Http\Controllers\Api\V1\UserRoleController;
use App\Http\Controllers\Api\V1\UsersController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Authentication and user endpoints live under /api (existing contract).
| Role, permission and user-role endpoints are versioned under /api/v1.
|
*/

// Public auth endpoints (no authentication required)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::post('/refresh', [AuthController::class, 'refresh'])->middleware('auth:sanctum');
    Route::get('/me', [AuthController::class, 'me'])->middleware('auth:sanctum');
    Route::patch('/me', [AuthController::class, 'updateProfile'])->middleware('auth:sanctum');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// Protected API routes
Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    // Users (existing /api/users contract)
    Route::get('users', [UsersController::class, 'index'])->middleware('permission:users.view');
    Route::post('users', [UsersController::class, 'store'])->middleware('permission:users.create');
    Route::get('users/{id}', [UsersController::class, 'show'])->whereUuid('id')->middleware('permission:users.view');
    Route::patch('users/{id}', [UsersController::class, 'update'])->whereUuid('id')->middleware('permission:users.update');
    Route::delete('users/{id}', [UsersController::class, 'destroy'])->whereUuid('id')->middleware('permission:users.delete');
    Route::patch('users/{id}/status', [UsersController::class, 'changeStatus'])->whereUuid('id')->middleware('permission:users.status');

    // Versioned RBAC endpoints — /api/v1
    Route::prefix('v1')->group(function () {
        // Roles
        Route::get('roles', [RoleController::class, 'index'])->middleware('permission:roles.view');
        Route::post('roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
        Route::get('roles/{id}', [RoleController::class, 'show'])->whereUuid('id')->middleware('permission:roles.view');
        Route::patch('roles/{id}', [RoleController::class, 'update'])->whereUuid('id')->middleware('permission:roles.update');
        Route::delete('roles/{id}', [RoleController::class, 'destroy'])->whereUuid('id')->middleware('permission:roles.delete');
        Route::get('roles/{id}/permissions', [RoleController::class, 'permissions'])->whereUuid('id')->middleware('permission:roles.view');
        Route::get('roles/{id}/users', [RoleController::class, 'users'])->whereUuid('id')->middleware(['permission:roles.view', 'permission:users.view']);
        Route::put('roles/{id}/permissions', [RoleController::class, 'syncPermissions'])->whereUuid('id')->middleware('permission:roles.permissions.sync');

        // Permissions
        Route::get('permissions', [PermissionController::class, 'index'])->middleware('permission:permissions.view');
        Route::get('permissions/{id}', [PermissionController::class, 'show'])->whereUuid('id')->middleware('permission:permissions.view');

        // User roles
        Route::get('users/{userId}/roles', [UserRoleController::class, 'roles'])->whereUuid('userId')->middleware('permission:users.roles.view');
        Route::put('users/{userId}/roles', [UserRoleController::class, 'syncRoles'])->whereUuid('userId')->middleware('permission:users.roles.sync');

        /*
        | Documents
        |
        | Static segments are declared before the {document} routes. Every
        | endpoint requires a capability from the permission registry; the
        | DocumentPolicy adds ownership/visibility checks per record.
        */
        Route::get('documents/stats', [DocumentStorageController::class, 'stats'])->middleware('permission:documents.manage_storage');
        Route::get('documents/storage/health', [DocumentStorageController::class, 'health'])->middleware('permission:documents.manage_storage');

        Route::get('documents/access/candidates', [DocumentController::class, 'accessCandidates'])->middleware('permission:documents.update');

        Route::get('documents/categories', [DocumentCategoryController::class, 'index'])->middleware('permission:documents.view');
        Route::post('documents/categories', [DocumentCategoryController::class, 'store'])->middleware('permission:documents.manage_categories');
        Route::patch('documents/categories/{category}', [DocumentCategoryController::class, 'update'])->whereUuid('category')->middleware('permission:documents.manage_categories');
        Route::delete('documents/categories/{category}', [DocumentCategoryController::class, 'destroy'])->whereUuid('category')->middleware('permission:documents.manage_categories');

        Route::get('documents', [DocumentController::class, 'index'])->middleware('permission:documents.view');
        Route::post('documents', [DocumentController::class, 'store'])->middleware('permission:documents.upload');

        Route::get('documents/{document}', [DocumentController::class, 'show'])->whereUuid('document')->middleware('permission:documents.view');
        Route::patch('documents/{document}', [DocumentController::class, 'update'])->whereUuid('document')->middleware('permission:documents.update');
        Route::delete('documents/{document}', [DocumentController::class, 'destroy'])->whereUuid('document')->middleware('permission:documents.delete');
        Route::post('documents/{document}/restore', [DocumentController::class, 'restore'])->whereUuid('document')->middleware('permission:documents.delete');

        Route::put('documents/{document}/content', [DocumentController::class, 'replaceContent'])->whereUuid('document')->middleware('permission:documents.update');
        Route::get('documents/{document}/download', [DocumentController::class, 'download'])->whereUuid('document')->middleware('permission:documents.download');
        Route::get('documents/{document}/preview', [DocumentController::class, 'preview'])->whereUuid('document')->middleware('permission:documents.download');
        Route::post('documents/{document}/link', [DocumentController::class, 'link'])->whereUuid('document')->middleware('permission:documents.download');

        Route::get('documents/{document}/versions', [DocumentController::class, 'versions'])->whereUuid('document')->middleware('permission:documents.view');
        Route::get('documents/{document}/versions/{version}/download', [DocumentController::class, 'downloadVersion'])
            ->whereUuid('document')
            ->whereNumber('version')
            ->middleware('permission:documents.download');

        Route::get('documents/{document}/access', [DocumentController::class, 'access'])->whereUuid('document')->middleware('permission:documents.update');
        Route::put('documents/{document}/access', [DocumentController::class, 'syncAccess'])->whereUuid('document')->middleware('permission:documents.update');
        Route::get('documents/{document}/audit', [DocumentController::class, 'audit'])->whereUuid('document')->middleware('permission:documents.view_audit');
    });
});

/*
| Signed document delivery. Clients that cannot send a bearer token (for
| example an <img> tag in the Sonoscan UI) use a short-lived link minted by
| POST /api/v1/documents/{document}/link. The signature is the authorization.
*/
Route::prefix('v1')->middleware('throttle:api')->group(function () {
    Route::get('documents/{document}/content', [DocumentController::class, 'content'])
        ->whereUuid('document')
        ->middleware('signed')
        ->name('documents.content');
});
