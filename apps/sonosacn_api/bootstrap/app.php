<?php

use App\Http\Middleware\CheckPermission;
use App\Http\Middleware\CheckRole;
use App\Providers\AppServiceProvider;
use App\Services\Documents\DocumentException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\HandleCors;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->remove(HandleCors::class);
        $middleware->append(App\Http\Middleware\HandleCors::class);
        // API-only app: never attempt to redirect unauthenticated requests to a `login` route.
        $middleware->redirectGuestsTo(null);
        $middleware->statefulApi();
        $middleware->alias([
            'role' => CheckRole::class,
            'permission' => CheckPermission::class,
        ]);
    })->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (ValidationException $e, Request $request) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
                'errors' => $e->errors(),
            ], $e->status);
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthenticated.',
            ], 401);
        });

        $exceptions->render(function (AuthorizationException $e, Request $request) {
            return response()->json([
                'status' => 'error',
                'code' => 'FORBIDDEN',
                'message' => 'This action is unauthorized.',
            ], 403);
        });

        // Document validation/storage failures carry a client-safe message and a
        // stable code so the admin UI can render actionable feedback.
        $exceptions->render(function (DocumentException $e, Request $request) {
            $payload = [
                'status' => 'error',
                'code' => $e->errorCode,
                'message' => $e->getMessage(),
            ];

            if ($e->field !== null) {
                $payload['errors'] = [$e->field => [$e->getMessage()]];
            }

            return response()->json($payload, $e->status);
        });
    })->withProviders([
        AppServiceProvider::class,
    ])->create();
