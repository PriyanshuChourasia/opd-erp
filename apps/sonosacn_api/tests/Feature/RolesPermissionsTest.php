<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RolesPermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    /** @test */
    public function it_lists_roles()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->getJson('/api/v1/roles');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'display_name', 'description', 'is_system', 'created_at'],
                ],
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'per_page', 'total'],
            ]);
    }

    /** @test */
    public function it_creates_role()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->postJson('/api/v1/roles', [
                'name' => 'test_role',
                'display_name' => 'Test Role',
                'description' => 'A test role',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.name', 'test_role')
            ->assertJsonPath('data.display_name', 'Test Role')
            ->assertJsonPath('data.slug', 'test-role');

        $this->assertDatabaseHas('roles', [
            'name' => 'test_role',
            'display_name' => 'Test Role',
        ]);
    }

    /** @test */
    public function it_prevents_duplicate_role_name()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        Role::create([
            'name' => 'existing_role',
            'display_name' => 'Existing Role',
        ]);

        $response = $this->actingAs($admin)
            ->postJson('/api/v1/roles', [
                'name' => 'existing_role',
                'display_name' => 'Duplicate',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    /** @test */
    public function it_shows_role()
    {
        $role = Role::create([
            'name' => 'show_role',
            'display_name' => 'Show Role',
        ]);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->getJson("/api/v1/roles/{$role->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.id', $role->id)
            ->assertJsonPath('data.name', 'show_role');
    }

    /** @test */
    public function it_updates_role()
    {
        $role = Role::create([
            'name' => 'update_role',
            'display_name' => 'Update Role',
        ]);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->patchJson("/api/v1/roles/{$role->id}", [
                'display_name' => 'Updated Role',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.display_name', 'Updated Role');

        $this->assertDatabaseHas('roles', [
            'id' => $role->id,
            'display_name' => 'Updated Role',
        ]);
    }

    /** @test */
    public function it_prevents_update_of_system_roles()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->patchJson("/api/v1/roles/{$admin->getRoleNames()->first()}", [
                'display_name' => 'Modified',
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    /** @test */
    public function it_deletes_role()
    {
        $role = Role::create([
            'name' => 'delete_role',
            'display_name' => 'Delete Role',
        ]);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->deleteJson("/api/v1/roles/{$role->id}");

        $response->assertStatus(204);

        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
    }

    /** @test */
    public function it_prevents_delete_of_system_roles()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->deleteJson('/api/v1/roles/admin');

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    /** @test */
    public function it_requires_authentication()
    {
        $response = $this->getJson('/api/v1/roles');

        $response->assertStatus(401);
    }

    /** @test */
    public function it_requires_permission_for_create()
    {
        $user = User::factory()->create();
        $user->assignRole('viewer');

        $response = $this->actingAs($user)
            ->postJson('/api/v1/roles', [
                'name' => 'new_role',
                'display_name' => 'New Role',
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    /** @test */
    public function it_lists_permissions()
    {
        $user = User::factory()->create();
        $user->assignRole('admin');

        $response = $this->actingAs($user)
            ->getJson('/api/v1/permissions');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'display_name', 'description', 'resource', 'action', 'created_at'],
                ],
                'links',
                'meta',
            ]);
    }

    /** @test */
    public function it_shows_permission()
    {
        $permission = \App\Models\Permission::create([
            'name' => 'test.permission',
            'display_name' => 'Test Permission',
            'resource' => 'test',
            'action' => 'read',
        ]);

        $user = User::factory()->create();
        $user->assignRole('admin');

        $response = $this->actingAs($user)
            ->getJson("/api/v1/permissions/{$permission->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.id', $permission->id)
            ->assertJsonPath('data.name', 'test.permission');
    }

    /** @test */
    public function it_syncs_role_permissions()
    {
        $role = Role::create([
            'name' => 'sync_role',
            'display_name' => 'Sync Role',
        ]);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $permissions = \App\Models\Permission::where('resource', 'users')->get();

        $response = $this->actingAs($admin)
            ->putJson("/api/v1/roles/{$role->id}/permissions", [
                'permission_ids' => $permissions->pluck('id')->toArray(),
            ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'name',
                    'display_name',
                    'permissions' => [
                        '*' => ['id', 'name', 'slug', 'display_name'],
                    ],
                ],
            ]);

        $this->assertCount($permissions->count(), $role->fresh()->permissions);
    }

    /** @test */
    public function it_syncs_user_roles()
    {
        $user = User::factory()->create();
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $roles = Role::where('is_system', false)->get();

        $response = $this->actingAs($admin)
            ->putJson("/api/v1/users/{$user->id}/roles", [
                'role_ids' => $roles->pluck('id')->toArray(),
            ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'roles' => [
                        '*' => ['id', 'name', 'display_name', 'is_system'],
                    ],
                ],
            ]);

        $this->assertCount($roles->count(), $user->fresh()->getRoleNames());
    }

    /** @test */
    public function it_prevents_self_role_assignment()
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $response = $this->actingAs($admin)
            ->putJson("/api/v1/users/{$admin->id}/roles", [
                'role_ids' => [],
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }
}
