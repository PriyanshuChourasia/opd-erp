<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_me_returns_roles_and_effective_permissions(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $admin->assignRole('admin');

        $token = $admin->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me');

        $response->assertStatus(200)
            ->assertJsonPath('data.user.email', 'admin@sonoscan.local')
            ->assertJsonPath('data.user.roles.0.name', 'admin')
            ->assertJsonStructure([
                'data' => [
                    'user' => ['id', 'name', 'email', 'is_active', 'roles', 'permissions'],
                ],
            ]);

        $permissions = $response->json('data.user.permissions');
        $this->assertContains('users.view', $permissions);
        $this->assertContains('roles.update', $permissions);
        $this->assertContains('permissions.view', $permissions);
    }

    public function test_user_can_update_their_own_profile(): void
    {
        $user = User::create([
            'name' => 'Old Name',
            'email' => 'profile@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->patchJson('/api/auth/me', [
                'name' => 'New Name',
                'email' => 'new-profile@sonoscan.local',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.user.name', 'New Name')
            ->assertJsonPath('data.user.email', 'new-profile@sonoscan.local');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'name' => 'New Name',
            'email' => 'new-profile@sonoscan.local',
        ]);
    }

    public function test_password_change_requires_the_current_password(): void
    {
        $user = User::create([
            'name' => 'Password User',
            'email' => 'password@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->patchJson('/api/auth/me', [
                'current_password' => 'wrong-password',
                'password' => 'New@123456',
                'password_confirmation' => 'New@123456',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('current_password');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->patchJson('/api/auth/me', [
                'current_password' => 'Test@123456',
                'password' => 'New@123456',
                'password_confirmation' => 'New@123456',
            ])
            ->assertStatus(200);

        $this->postJson('/api/auth/login', [
            'email' => 'password@sonoscan.local',
            'password' => 'New@123456',
        ])->assertStatus(200);
    }

    public function test_deactivated_user_cannot_log_in(): void
    {
        User::create([
            'name' => 'Inactive',
            'email' => 'inactive@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => false,
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'inactive@sonoscan.local',
            'password' => 'Test@123456',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }
}
