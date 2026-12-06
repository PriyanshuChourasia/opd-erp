<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Roles\StoreRoleRequest;
use App\Http\Requests\Roles\SyncRolePermissionsRequest;
use App\Http\Requests\Roles\UpdateRoleRequest;
use App\Http\Resources\PermissionCollection;
use App\Http\Resources\RoleCollection;
use App\Http\Resources\RoleResource;
use App\Http\Resources\UserCollection;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    public function index(Request $request): RoleCollection
    {
        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $query = Role::query();

        if ($request->has('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('display_name', 'like', "%{$search}%");
            });
        }

        if ($request->has('status')) {
            $query->where('is_system', $request->query('status') === 'system');
        }

        $roles = $query->withCount(['permissions', 'users'])->orderBy('name')->paginate($perPage);

        return new RoleCollection($roles);
    }

    public function store(StoreRoleRequest $request): JsonResponse
    {
        $data = $request->validated();
        $permissions = $data['permissions'] ?? [];

        // Creating a role is separate from granting capabilities: without this guard a
        // caller with roles.create could mint an administrator-equivalent role.
        if (! empty($permissions) && ! $request->user()->hasPermission('roles.permissions.sync')) {
            return response()->json([
                'status' => 'error',
                'code' => 'ROLE_ASSIGNMENT_FORBIDDEN',
                'message' => 'You cannot create a role with permissions beyond your own scope.',
            ], 403);
        }

        $role = Role::create($data);

        if (! empty($permissions)) {
            $permissionModels = Permission::whereIn('id', $permissions)->get();
            $role->permissions()->sync($permissionModels->pluck('id'));
        }

        return response()->json([
            'status' => 'success',
            'data' => new RoleResource($role->load('permissions')),
        ], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $role = Role::withCount('users')->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => new RoleResource($role->load('permissions')),
        ]);
    }

    public function update(UpdateRoleRequest $request, string $id): JsonResponse
    {
        $role = Role::findOrFail($id);

        if ($role->is_system) {
            return response()->json([
                'status' => 'error',
                'message' => 'System roles cannot be modified.',
            ], 403);
        }

        $data = $request->validated();
        $role->update($data);

        return response()->json([
            'status' => 'success',
            'data' => new RoleResource($role->load('permissions')),
        ]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $role = Role::findOrFail($id);

        if ($role->is_system) {
            return response()->json([
                'status' => 'error',
                'message' => 'System roles cannot be deleted.',
            ], 403);
        }

        $assignedUsers = $role->users()->count();

        $role->delete();

        return response()->json([
            'status' => 'success',
            'message' => $assignedUsers > 0
                ? "Role deleted. It was detached from {$assignedUsers} user(s)."
                : 'Role deleted successfully.',
        ]);
    }

    public function users(Request $request, string $id): UserCollection
    {
        $role = Role::findOrFail($id);

        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $users = $role->users()->with('roles')->orderBy('name')->paginate($perPage);

        return new UserCollection($users);
    }

    public function permissions(Request $request, string $id): PermissionCollection
    {
        $role = Role::findOrFail($id);

        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $permissions = $role->permissions()
            ->orderBy('resource')
            ->orderBy('action')
            ->paginate($perPage);

        return new PermissionCollection($permissions);
    }

    public function syncPermissions(SyncRolePermissionsRequest $request, string $id): JsonResponse
    {
        $role = Role::findOrFail($id);

        if ($role->is_system) {
            return response()->json([
                'status' => 'error',
                'message' => 'System roles cannot have their permissions modified.',
            ], 403);
        }

        $permissionIds = $request->validated('permissions');
        $permissionModels = Permission::whereIn('id', $permissionIds)->get();

        $role->permissions()->sync($permissionModels->pluck('id'));

        return response()->json([
            'status' => 'success',
            'data' => new RoleResource($role->load('permissions')),
            'message' => 'Permissions synchronized successfully.',
        ]);
    }
}
