<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Roles\SyncUserRolesRequest;
use App\Http\Resources\RoleCollection;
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

        $roles = $user->roles()->orderBy('name')->paginate($perPage);

        return new RoleCollection($roles);
    }

    public function syncRoles(SyncUserRolesRequest $request, string $userId): JsonResponse
    {
        $user = User::findOrFail($userId);

        $authenticatedUser = $request->user();

        if ($authenticatedUser->id === $userId) {
            return response()->json([
                'status' => 'error',
                'message' => 'You cannot modify your own roles.',
            ], 403);
        }

        $systemRoles = Role::where('is_system', true)->pluck('id');
        $requestedRoleIds = $request->validated('roles');

        $invalidSystemRoles = array_intersect($requestedRoleIds, $systemRoles->toArray());

        if (!empty($invalidSystemRoles)) {
            return response()->json([
                'status' => 'error',
                'message' => 'System roles cannot be assigned or removed via this endpoint.',
            ], 403);
        }

        $roleModels = Role::whereIn('id', $requestedRoleIds)->get();
        $user->roles()->sync($roleModels->pluck('id'));

        return response()->json([
            'status' => 'success',
            'data' => new RoleCollection($user->fresh()->roles()->paginate(15)),
            'message' => 'Roles synchronized successfully.',
        ]);
    }
}
