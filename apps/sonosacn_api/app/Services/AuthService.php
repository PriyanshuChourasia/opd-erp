<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class AuthService
{
    public function register(array $data): User
    {
        return User::create(array_merge($data, [
            'is_active' => true,
        ]));
    }

    public function forgotPassword(string $email): void
    {
        $user = User::where('email', $email)->first();

        if (! $user) {
            // Do not reveal whether the email exists (no account enumeration).
            return;
        }

        $token = Str::random(64);

        cache()->put(
            'password_reset:' . $token,
            ['email' => $email],
            now()->addMinutes(60)
        );

        $resetUrl = config('app.url') . "/reset-password?token={$token}";

        Mail::raw("Click here to reset your password: {$resetUrl}", function ($message) use ($email) {
            $message->to($email)->subject('Reset your password');
        });
    }

    public function resetPassword(string $token, string $email, string $password): void
    {
        $payload = cache()->get('password_reset:' . $token);

        if (! $payload || $payload['email'] !== $email) {
            throw new \RuntimeException('Invalid or expired password reset token.');
        }

        cache()->forget('password_reset:' . $token);

        User::where('email', $email)->update([
            'password' => Hash::make($password),
        ]);
    }
}
