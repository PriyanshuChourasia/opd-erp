<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\PermissionCollection;
use App\Http\Resources\PermissionResource;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    public function index(Request $request): PermissionCollection
    {
        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $query = Permission::query();

        if ($request->has('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('display_name', 'like', "%{$search}%");
            });
        }

        if ($request->has('resource')) {
            $query->where('resource', $request->query('resource'));
        }

        $permissions = $query->orderBy('resource')->orderBy('action')->paginate($perPage);

        return new PermissionCollection($permissions);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $permission = Permission::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => new PermissionResource($permission),
        ]);
    }
}
