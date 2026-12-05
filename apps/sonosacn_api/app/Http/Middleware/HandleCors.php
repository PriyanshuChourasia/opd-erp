<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class HandleCors
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $origins = config('cors.allowed_origins', []);
        $allowedOrigins = is_array($origins)
            ? collect($origins)->map(fn ($o) => trim((string) $o))->filter()->values()
            : collect(explode(',', (string) $origins))->map(fn ($o) => trim($o))->filter()->values();

        $origin = $request->headers->get('origin');
        $supportsCredentials = (bool) config('cors.supports_credentials', false);

        if ($origin && $allowedOrigins->contains($origin)) {
            $response->headers->set('Access-Control-Allow-Origin', $origin);

            if ($supportsCredentials) {
                $response->headers->set('Access-Control-Allow-Credentials', 'true');
            }
        }

        $response->headers->set('Access-Control-Allow-Methods', (string) config('cors.allowed_methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS'));
        $response->headers->set('Access-Control-Allow-Headers', (string) config('cors.allowed_headers', 'Content-Type, Authorization, X-Requested-With, X-CSRF-TOKEN'));
        $response->headers->set('Access-Control-Expose-Headers', (string) (config('cors.exposed_headers', '') ?? ''));
        $response->headers->set('Access-Control-Max-Age', (string) (config('cors.max_age', 0) ?? 0));

        if ($request->method() === 'OPTIONS') {
            $response->setStatusCode(204);
        }

        return $response;
    }
}
