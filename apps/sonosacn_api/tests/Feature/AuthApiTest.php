<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_returns_ok(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'ok',
                'service' => config('app.name'),
            ]);
    }

    public function test_register_creates_user_and_returns_token(): void
    {
        $payload = [
            'name' => 'Test User',
            'email' => 'register@sonoscan.local',
            'password' => 'Test@123456',
            'password_confirmation' => 'Test@123456',
        ];

        $response = $this->postJson('/api/auth/register', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
            ])
            ->assertJsonStructure([
                'status',
                'data' => [
                    'user' => ['id', 'name', 'email', 'is_active', 'created_at', 'updated_at'],
                    'token',
                ],
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'register@sonoscan.local',
            'name' => 'Test User',
        ]);
    }

    public function test_register_fails_with_validation_errors(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => '',
            'email' => 'not-an-email',
            'password' => 'short',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_register_fails_with_duplicate_email(): void
    {
        User::create([
            'name' => 'Existing',
            'email' => 'existing@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/auth/register', [
            'name' => 'New',
            'email' => 'existing@sonoscan.local',
            'password' => 'Test@123456',
            'password_confirmation' => 'Test@123456',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_returns_token_for_valid_credentials(): void
    {
        $user = User::create([
            'name' => 'Login User',
            'email' => 'login@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'login@sonoscan.local',
            'password' => 'Test@123456',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
            ])
            ->assertJsonStructure([
                'data' => ['user', 'token'],
            ]);

        $token = $response->json('data.token');
        $meResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/auth/me');
        $meResponse->assertStatus(200)
            ->assertJson([
                'data' => [
                    'user' => [
                        'email' => 'login@sonoscan.local',
                    ],
                ],
            ]);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::create([
            'name' => 'Locked',
            'email' => 'locked@sonoscan.local',
            'password' => 'Correct@123456',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'locked@sonoscan.local',
            'password' => 'Wrong@123456',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'status' => 'error',
            ])
            ->assertJsonValidationErrors(['email']);
    }

    public function test_me_returns_authenticated_user(): void
    {
        $user = User::create([
            'name' => 'Me User',
            'email' => 'me@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/auth/me');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'email' => 'me@sonoscan.local',
                    ],
                ],
            ]);
    }

    public function test_me_fails_without_token(): void
    {
        $response = $this->getJson('/api/auth/me');

        $response->assertStatus(401);
    }

    public function test_logout_invalidates_token(): void
    {
        $user = User::create([
            'name' => 'Logout User',
            'email' => 'logout@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/auth/logout');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'Logged out successfully.',
            ]);

        $this->assertDatabaseMissing('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'name' => 'test',
        ]);
    }

    public function test_forgot_password_does_not_reveal_email_existence(): void
    {
        $response = $this->postJson('/api/auth/forgot-password', [
            'email' => 'nonexistent@sonoscan.local',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'If a matching account exists, a password reset link has been sent.',
            ]);
    }

    public function test_reset_password_with_valid_token(): void
    {
        $user = User::create([
            'name' => 'Reset User',
            'email' => 'reset@sonoscan.local',
            'password' => 'Old@123456',
            'is_active' => true,
        ]);

        $token = 'test-reset-token';
        cache()->put('password_reset:' . $token, ['email' => 'reset@sonoscan.local'], now()->addMinutes(60));

        $response = $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => 'reset@sonoscan.local',
            'password' => 'New@123456',
            'password_confirmation' => 'New@123456',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'Your password has been reset.',
            ]);

        $this->assertTrue(Hash::check('New@123456', $user->fresh()->password));
    }

    public function test_reset_password_fails_with_invalid_token(): void
    {
        $user = User::create([
            'name' => 'Reset Fail',
            'email' => 'resetfail@sonoscan.local',
            'password' => 'Old@123456',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/auth/reset-password', [
            'token' => 'invalid-token',
            'email' => 'resetfail@sonoscan.local',
            'password' => 'New@123456',
            'password_confirmation' => 'New@123456',
        ]);

        $response->assertStatus(500);
    }
}
