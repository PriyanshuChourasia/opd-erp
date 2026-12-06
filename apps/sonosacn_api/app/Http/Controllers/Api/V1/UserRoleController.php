<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Roles\SyncUserRolesRequest;
use App\Http\Resources\RoleCollection;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserRoleController extends Controller
{
    public function roles(Request $request, string $userId): RoleCollection
    {
        $user = User::findOrFail($userId);

        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $roles = $user->roles()->withCount('permissions')->orderBy('name')->paginate($perPage);

        return new RoleCollection($roles);
    }

    public function syncRoles(SyncUserRolesRequest $request, string $userId): JsonResponse
    {
        $user = User::findOrFail($userId);
        $actor = $request->user();

        if ($actor->id === $user->id) {
            return response()->json([
                'status' => 'error',
                'code' => 'SELF_ROLE_CHANGE_NOT_ALLOWED',
                'message' => 'You cannot modify your own roles.',
            ], 403);
        }

        $requestedRoles = Role::with('permissions')
            ->whereIn('id', $request->validated('roles'))
            ->get();

        // A caller may never grant a privilege they do not hold themselves, nor modify a
        // user who currently holds privileges beyond the caller's own scope. This blocks
        // managers from promoting anyone to administrator or stripping administrator access.
        $actorPermissions = $actor->getAllPermissions()->pluck('name')->unique();
        $proposedPermissions = $requestedRoles
            ->flatMap(fn (Role $role) => $role->permissions->pluck('name'))
            ->unique();
        $currentPermissions = $user->getAllPermissions()->pluck('name')->unique();

        if ($proposedPermissions->merge($currentPermissions)->unique()->diff($actorPermissions)->isNotEmpty()) {
            return response()->json([
                'status' => 'error',
                'code' => 'ROLE_ASSIGNMENT_FORBIDDEN',
                'message' => 'You cannot assign or remove roles with privileges beyond your own scope.',
            ], 403);
        }

        $adminRole = Role::where('name', 'admin')->first();
        $losesAdmin = $adminRole
            && $user->hasRole('admin')
            && ! $requestedRoles->contains('id', $adminRole->id);

        if ($losesAdmin && $this->adminCount() <= 1) {
            return response()->json([
                'status' => 'error',
                'code' => 'LAST_ADMIN_PROTECTED',
                'message' => 'The last administrator must keep the administrator role.',
            ], 409);
        }

        $user->roles()->sync($requestedRoles->pluck('id'));

        return response()->json([
            'status' => 'success',
            'data' => RoleResource::collection(
                $user->fresh()->roles()->withCount('permissions')->orderBy('name')->get()
            )->resolve($request),
            'message' => 'Roles synchronized successfully.',
        ]);
    }

    private function adminCount(): int
    {
        return User::whereHas('roles', fn ($q) => $q->where('roles.name', 'admin'))->count();
    }
}
