<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UsersApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    /**
     * @return array{0: User, 1: string}
     */
    private function adminToken(): array
    {
        $admin = User::create([
            'name' => 'Admin',
            'email' => 'admin@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $admin->assignRole('admin');

        return [$admin, $admin->createToken('test')->plainTextToken];
    }

    private function bearer(string $token): array
    {
        return ['Authorization' => 'Bearer '.$token];
    }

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

        [, $token] = $this->adminToken();

        $response = $this->withHeaders($this->bearer($token))
            ->getJson('/api/users');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonStructure([
                'status',
                'data' => [
                    '*' => ['id', 'name', 'email', 'is_active', 'roles', 'created_at'],
                ],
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

        [, $token] = $this->adminToken();

        $response = $this->withHeaders($this->bearer($token))
            ->getJson('/api/users?search=Searchable');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
        $this->assertEquals('Searchable User', $response->json('data.0.name'));
    }

    public function test_users_index_filters_by_role_and_status(): void
    {
        [, $token] = $this->adminToken();

        $viewer = User::create([
            'name' => 'Viewer Person',
            'email' => 'viewer@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $viewer->assignRole('viewer');

        $viewerRole = Role::where('name', 'viewer')->firstOrFail();

        $roleFilter = $this->withHeaders($this->bearer($token))
            ->getJson('/api/users?role='.$viewerRole->id);

        $roleFilter->assertStatus(200);
        $this->assertCount(1, $roleFilter->json('data'));
        $this->assertSame('Viewer Person', $roleFilter->json('data.0.name'));

        $statusFilter = $this->withHeaders($this->bearer($token))
            ->getJson('/api/users?status=inactive');

        $statusFilter->assertStatus(200);
        $this->assertSame(0, $statusFilter->json('meta.total'));
    }

    public function test_users_index_requires_permission(): void
    {
        $user = User::create([
            'name' => 'No Perms',
            'email' => 'noperms@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $token = $user->createToken('test')->plainTextToken;

        $this->withHeaders($this->bearer($token))
            ->getJson('/api/users')
            ->assertStatus(403);
    }

    public function test_users_index_returns_401_without_token(): void
    {
        $this->getJson('/api/users')->assertStatus(401);
    }

    public function test_store_user_creates_user(): void
    {
        [, $token] = $this->adminToken();

        $response = $this->withHeaders($this->bearer($token))
            ->postJson('/api/users', [
                'name' => 'New User',
                'email' => 'new@sonoscan.local',
                'password' => 'New@123456',
                'password_confirmation' => 'New@123456',
            ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonStructure([
                'data' => ['id', 'name', 'email', 'is_active', 'roles', 'created_at', 'updated_at'],
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'new@sonoscan.local',
            'name' => 'New User',
            'is_active' => true,
        ]);
    }

    public function test_show_user_returns_user_with_roles(): void
    {
        [, $token] = $this->adminToken();

        $target = User::create([
            'name' => 'Target',
            'email' => 'target@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $target->assignRole('viewer');

        $response = $this->withHeaders($this->bearer($token))
            ->getJson('/api/users/'.$target->id);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'id' => $target->id,
                    'email' => 'target@sonoscan.local',
                    'roles' => [
                        ['name' => 'viewer'],
                    ],
                ],
            ]);
    }

    public function test_update_user_modifies_fields(): void
    {
        [, $token] = $this->adminToken();

        $target = User::create([
            'name' => 'To Update',
            'email' => 'toupdate@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeaders($this->bearer($token))
            ->patchJson('/api/users/'.$target->id, [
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

    public function test_deactivating_a_user_revokes_their_tokens(): void
    {
        [, $token] = $this->adminToken();

        $target = User::create([
            'name' => 'Has Token',
            'email' => 'hastoken@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $target->createToken('target-token');

        $this->assertDatabaseCount('personal_access_tokens', 2);

        $this->withHeaders($this->bearer($token))
            ->patchJson('/api/users/'.$target->id.'/status', ['is_active' => false])
            ->assertStatus(200);

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_destroy_user_deletes(): void
    {
        [, $token] = $this->adminToken();

        $target = User::create([
            'name' => 'To Delete',
            'email' => 'todelete@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeaders($this->bearer($token))
            ->deleteJson('/api/users/'.$target->id);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'message' => 'User deleted successfully.',
            ]);

        $this->assertDatabaseMissing('users', ['id' => $target->id]);
    }

    public function test_destroy_own_account_not_allowed(): void
    {
        [$admin, $token] = $this->adminToken();

        $response = $this->withHeaders($this->bearer($token))
            ->deleteJson('/api/users/'.$admin->id);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'code' => 'SELF_DELETE_NOT_ALLOWED',
            ]);

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_change_status_deactivates(): void
    {
        [, $token] = $this->adminToken();

        $target = User::create([
            'name' => 'To Deactivate',
            'email' => 'todeactivate@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);

        $response = $this->withHeaders($this->bearer($token))
            ->patchJson('/api/users/'.$target->id.'/status', [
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
        [$admin, $token] = $this->adminToken();

        $response = $this->withHeaders($this->bearer($token))
            ->patchJson('/api/users/'.$admin->id.'/status', [
                'is_active' => false,
            ]);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'code' => 'SELF_LOCKOUT_NOT_ALLOWED',
            ]);
    }

    public function test_last_admin_cannot_be_deactivated_by_another_actor(): void
    {
        [, $token] = $this->adminToken();

        // A manager can change statuses but must not remove the only administrator.
        $manager = User::create([
            'name' => 'Manager',
            'email' => 'manager@sonoscan.local',
            'password' => 'Test@123456',
            'is_active' => true,
        ]);
        $manager->assignRole('manager');
        $managerToken = $manager->createToken('manager')->plainTextToken;

        $admin = User::where('email', 'admin@sonoscan.local')->firstOrFail();

        $this->withHeaders($this->bearer($managerToken))
            ->patchJson('/api/users/'.$admin->id.'/status', ['is_active' => false])
            ->assertStatus(409)
            ->assertJson(['code' => 'LAST_ADMIN_PROTECTED']);

        $this->assertDatabaseHas('users', ['id' => $admin->id, 'is_active' => true]);
    }
}
