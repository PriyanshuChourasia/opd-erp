<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UsersApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_index_paginates(): void
    {
        User::create([
            'name' => 'User One',
            'email' => 'one@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        User::create([
            'name' => 'User Two',
            'email' => 'two@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => false,
        ]);

        $user = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/users');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
            ])
            ->assertJsonStructure([
                'status',
                'data',
                'meta' => ['current_page', 'per_page', 'total', 'last_page'],
            ]);

        $this->assertCount(3, $response->json('data'));
        $this->assertEquals(3, $response->json('meta.total'));
    }

    public function test_users_index_supports_search(): void
    {
        User::create([
            'name' => 'Searchable User',
            'email' => 'search@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        User::create([
            'name' => 'Other User',
            'email' => 'other@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $user = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/users?search=Searchable');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
        $this->assertEquals('Searchable User', $response->json('data.0.name'));
    }

    public function test_users_index_returns_401_without_token(): void
    {
        $response = $this->getJson('/api/users');

        $response->assertStatus(401);
    }

    public function test_store_user_creates_user(): void
    {
        $user = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/users', [
                'name' => 'New User',
                'email' => 'new@sonoscan.local',
                'password' => 'New@123456',
                'password_confirmation' => 'New@123456',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
            ])
            ->assertJsonStructure([
                'data' => ['id', 'name', 'email', 'is_active', 'created_at', 'updated_at'],
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'new@sonoscan.local',
            'name' => 'New User',
        ]);
    }

    public function test_show_user_returns_user(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $target = User::create([
            'name' => 'Target',
            'email' => 'target@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/users/' . $target->id);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'id' => $target->id,
                    'email' => 'target@sonoscan.local',
                ],
            ]);
    }

    public function test_update_user_modifies_fields(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $target = User::create([
            'name' => 'To Update',
            'email' => 'toupdate@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->patchJson('/api/users/' . $target->id, [
                'name' => 'Updated Name',
                'is_active' => false,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'name' => 'Updated Name',
                    'is_active' => false,
                ],
            ]);

        $this->assertDatabaseHas('users', [
            'id' => $target->id,
            'name' => 'Updated Name',
            'is_active' => false,
        ]);
    }

    public function test_destroy_user_deletes(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $target = User::create([
            'name' => 'To Delete',
            'email' => 'todelete@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->deleteJson('/api/users/' . $target->id);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'User deleted successfully.',
            ]);

        $this->assertDatabaseMissing('users', ['id' => $target->id]);
    }

    public function test_destroy_own_account_not_allowed(): void
    {
        $user = User::create([
            'name' => 'Self',
            'email' => 'self@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->deleteJson('/api/users/' . $user->id);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'code' => 'SELF_DELETE_NOT_ALLOWED',
            ]);

        $this->assertDatabaseHas('users', ['id' => $user->id]);
    }

    public function test_change_status_deactivates(): void
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $admin->createToken('test')->plainTextToken;

        $target = User::create([
            'name' => 'To Deactivate',
            'email' => 'todeactivate@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->patchJson('/api/users/' . $target->id . '/status', [
                'is_active' => false,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'is_active' => false,
                ],
            ]);
    }

    public function test_change_status_cannot_self_deactivate(): void
    {
        $user = User::create([
            'name' => 'Self',
            'email' => 'selfdeactivate@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->patchJson('/api/users/' . $user->id . '/status', [
                'is_active' => false,
            ]);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'code' => 'SELF_LOCKOUT_NOT_ALLOWED',
            ]);
    }
}
