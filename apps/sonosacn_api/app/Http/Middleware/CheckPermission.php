<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permissionName): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasPermission($permissionName)) {
            return response()->json([
                'status' => 'error',
                'message' => 'This action is unauthorized.',
            ], 403);
        }

        return $next($request);
    }
}
