<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Users\ChangeStatusRequest;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Resources\UserCollection;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UsersController extends Controller
{
    public function index(Request $request): UserCollection
    {
        $request->validate([
            'role' => ['sometimes', 'uuid'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $query = User::query()->with('roles');

        if ($request->has('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->has('email')) {
            $query->where('email', $request->query('email'));
        }

        if ($request->has('status')) {
            $query->where('is_active', $request->query('status') === 'active');
        }

        if ($request->has('role')) {
            $roleId = $request->query('role');
            $query->whereHas('roles', fn ($q) => $q->where('roles.id', $roleId));
        }

        $users = $query->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return new UserCollection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['is_active'] = $data['is_active'] ?? true;

        $user = User::create($data);

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user->load('roles')),
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $user = User::with('roles')->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user),
        ]);
    }

    public function update(UpdateUserRequest $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $data = $request->validated();

        $deactivating = array_key_exists('is_active', $data) && $data['is_active'] === false;

        if ($deactivating && $this->isLastAdmin($user)) {
            return $this->lastAdminResponse();
        }

        $user->update($data);

        if ($deactivating) {
            $user->tokens()->delete();
        }

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user->fresh()->load('roles')),
        ]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'code' => 'SELF_DELETE_NOT_ALLOWED',
                'message' => 'You cannot delete your own account. Use the status endpoint to deactivate instead.',
            ], 403);
        }

        if ($this->isLastAdmin($user)) {
            return $this->lastAdminResponse();
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'User deleted successfully.',
        ]);
    }

    public function changeStatus(ChangeStatusRequest $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $isActive = (bool) $request->validated('is_active');

        if ($user->id === $request->user()->id && ! $isActive) {
            return response()->json([
                'status' => 'error',
                'code' => 'SELF_LOCKOUT_NOT_ALLOWED',
                'message' => 'You cannot deactivate your own account.',
            ], 403);
        }

        if (! $isActive && $this->isLastAdmin($user)) {
            return $this->lastAdminResponse();
        }

        $user->update(['is_active' => $isActive]);

        if (! $isActive) {
            $user->tokens()->delete();
        }

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user->fresh()->load('roles')),
        ]);
    }

    private function isLastAdmin(User $user): bool
    {
        if (! $user->hasRole('admin')) {
            return false;
        }

        return User::whereHas('roles', fn ($q) => $q->where('roles.name', 'admin'))->count() <= 1;
    }

    private function lastAdminResponse(): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'code' => 'LAST_ADMIN_PROTECTED',
            'message' => 'The last active administrator cannot be removed or deactivated.',
        ], 409);
    }
}
