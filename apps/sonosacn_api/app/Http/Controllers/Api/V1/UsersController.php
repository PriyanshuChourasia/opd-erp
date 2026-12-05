<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Http\Requests\Users\ChangeStatusRequest;
use App\Http\Resources\UserResource;
use App\Http\Resources\UserCollection;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UsersController extends Controller
{
    public function index(Request $request): UserCollection
    {
        $perPage = min((int) $request->query('per_page', 15), 100);
        $perPage = max($perPage, 1);

        $query = User::query();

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

        $users = $query->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return new UserCollection($users);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user),
        ], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user),
        ]);
    }

    public function update(UpdateUserRequest $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $data = $request->validated();

        if (isset($data['password'])) {
            $data['password'] = $data['password'];
        }

        $user->update($data);

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user->fresh()),
        ]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);

        // Cannot delete yourself via DELETE — use status change instead
        if ($user->id === $request->user()->id) {
            return response()->json([
                'status' => 'error',
                'code' => 'SELF_DELETE_NOT_ALLOWED',
                'message' => 'You cannot delete your own account. Use the status endpoint to deactivate instead.',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'User deleted successfully.',
        ]);
    }

    public function changeStatus(ChangeStatusRequest $request, string $id): JsonResponse
    {
        $user = User::findOrFail($id);

        // Cannot change your own status to inactive (prevent self-lockout)
        if ($user->id === $request->user()->id && $request->validated('is_active') === false) {
            return response()->json([
                'status' => 'error',
                'code' => 'SELF_LOCKOUT_NOT_ALLOWED',
                'message' => 'You cannot deactivate your own account.',
            ], 403);
        }

        $user->update(['is_active' => $request->validated('is_active')]);

        return response()->json([
            'status' => 'success',
            'data' => new UserResource($user->fresh()),
        ]);
    }
}
