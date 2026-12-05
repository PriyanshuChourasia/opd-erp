<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        \Laravel\Sanctum\Sanctum::usePersonalAccessTokenModel(\App\Models\PersonalAccessToken::class);
    }

    public function boot(): void
    {
        RateLimiter::for('api', function ($request) {
            $maxAttempts = (int) config('app.rate_limit.attempts', 60);
            $decayMinutes = (int) config('app.rate_limit.decay_minutes', 1);

            return Limit::perMinute($maxAttempts)
                ->by($request->user()?->id ?: $request->ip())
                ->response(fn () => response()->json([
                    'message' => 'Too many attempts. Please try again later.',
                ], 429));
        });


    }
}
