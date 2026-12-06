<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolesPermissionsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    private function adminUser(): User
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');

        return $admin;
    }

    public function test_it_lists_roles()
    {
        $response = $this->actingAs($this->adminUser())
            ->getJson('/api/v1/roles');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'display_name', 'description', 'is_system', 'permission_count', 'created_at'],
                ],
                'links' => ['first', 'last', 'prev', 'next'],
                'meta' => ['current_page', 'per_page', 'total'],
            ])
            ->assertJsonPath('status', 'success');

        $admin = collect($response->json('data'))->firstWhere('name', 'admin');
        $this->assertGreaterThan(0, $admin['permission_count']);
    }

    public function test_it_counts_only_permissions_in_role_listing()
    {
        $response = $this->actingAs($this->adminUser())
            ->getJson('/api/v1/roles?search=viewer');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'viewer');
    }

    public function test_it_creates_role()
    {
        $response = $this->actingAs($this->adminUser())
            ->postJson('/api/v1/roles', [
                'name' => 'test_role',
                'slug' => 'test-role',
                'display_name' => 'Test Role',
                'description' => 'A test role',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.name', 'test_role')
            ->assertJsonPath('data.display_name', 'Test Role')
            ->assertJsonPath('data.slug', 'test-role')
            ->assertJsonPath('data.is_system', false);

        $this->assertDatabaseHas('roles', [
            'name' => 'test_role',
            'display_name' => 'Test Role',
        ]);
    }

    public function test_it_generates_slug_when_omitted()
    {
        $response = $this->actingAs($this->adminUser())
            ->postJson('/api/v1/roles', [
                'name' => 'Auto Slug Role',
                'display_name' => 'Auto Slug',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.slug', 'auto-slug-role');
    }

    public function test_it_prevents_duplicate_role_name()
    {
        Role::create([
            'name' => 'existing_role',
            'display_name' => 'Existing Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->postJson('/api/v1/roles', [
                'name' => 'existing_role',
                'display_name' => 'Duplicate',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    public function test_it_shows_role()
    {
        $role = Role::create([
            'name' => 'show_role',
            'display_name' => 'Show Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->getJson("/api/v1/roles/{$role->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.id', $role->id)
            ->assertJsonPath('data.name', 'show_role');
    }

    public function test_it_updates_role()
    {
        $role = Role::create([
            'name' => 'update_role',
            'display_name' => 'Update Role',
        ]);

        $response = $this->actingAs($this->adminUser())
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

    public function test_it_prevents_update_of_system_roles()
    {
        $adminRole = Role::where('name', 'admin')->firstOrFail();

        $response = $this->actingAs($this->adminUser())
            ->patchJson("/api/v1/roles/{$adminRole->id}", [
                'display_name' => 'Modified',
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseHas('roles', [
            'id' => $adminRole->id,
            'display_name' => 'Administrator',
        ]);
    }

    public function test_it_cannot_escalate_a_role_to_system_via_update()
    {
        $role = Role::create([
            'name' => 'plain_role',
            'display_name' => 'Plain Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->patchJson("/api/v1/roles/{$role->id}", [
                'is_system' => true,
            ]);

        $response->assertStatus(200);

        $this->assertFalse((bool) $role->fresh()->is_system);
    }

    public function test_it_deletes_role()
    {
        $role = Role::create([
            'name' => 'delete_role',
            'display_name' => 'Delete Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->deleteJson("/api/v1/roles/{$role->id}");

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
    }

    public function test_role_users_relationship_and_detach_on_delete()
    {
        $role = Role::create([
            'name' => 'assigned_role',
            'display_name' => 'Assigned Role',
        ]);

        $user = User::factory()->create();
        $user->roles()->sync([$role->id]);

        $this->assertCount(1, $role->fresh()->users);
        $this->assertSame($user->id, $role->fresh()->users->first()->id);

        $response = $this->actingAs($this->adminUser())
            ->deleteJson("/api/v1/roles/{$role->id}");

        $response->assertStatus(200);

        $this->assertDatabaseMissing('roles', ['id' => $role->id]);
        $this->assertDatabaseMissing('model_has_roles', ['role_id' => $role->id]);
        $this->assertCount(0, $user->fresh()->roles);
    }

    public function test_it_prevents_delete_of_system_roles()
    {
        $adminRole = Role::where('name', 'admin')->firstOrFail();

        $response = $this->actingAs($this->adminUser())
            ->deleteJson("/api/v1/roles/{$adminRole->id}");

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseHas('roles', ['id' => $adminRole->id]);
    }

    public function test_it_requires_authentication()
    {
        $response = $this->getJson('/api/v1/roles');

        $response->assertStatus(401);
    }

    public function test_it_requires_permission_for_create()
    {
        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');

        $response = $this->actingAs($viewer)
            ->postJson('/api/v1/roles', [
                'name' => 'new_role',
                'display_name' => 'New Role',
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    public function test_it_lists_permissions()
    {
        $response = $this->actingAs($this->adminUser())
            ->getJson('/api/v1/permissions');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'display_name', 'description', 'resource', 'action'],
                ],
                'links',
                'meta',
            ]);
    }

    public function test_it_filters_permissions_by_resource_and_search()
    {
        $response = $this->actingAs($this->adminUser())
            ->getJson('/api/v1/permissions?resource=roles&per_page=100');

        $response->assertStatus(200);

        foreach ($response->json('data') as $permission) {
            $this->assertSame('roles', $permission['resource']);
        }

        $search = $this->actingAs($this->adminUser())
            ->getJson('/api/v1/permissions?search=permissions.sync&per_page=100');

        $search->assertStatus(200);
        $this->assertGreaterThanOrEqual(1, count($search->json('data')));
        $this->assertSame('roles.permissions.sync', $search->json('data.0.name'));
    }

    public function test_it_shows_permission()
    {
        $permission = Permission::create([
            'name' => 'test.permission',
            'display_name' => 'Test Permission',
            'resource' => 'test',
            'action' => 'read',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->getJson("/api/v1/permissions/{$permission->id}");

        $response->assertStatus(200)
            ->assertJsonPath('data.id', $permission->id)
            ->assertJsonPath('data.name', 'test.permission');
    }

    public function test_it_requires_permission_to_list_permissions()
    {
        $role = Role::create(['name' => 'no_perms', 'display_name' => 'No Perms']);
        $user = User::factory()->create();
        $user->roles()->sync([$role->id]);

        $response = $this->actingAs($user)
            ->getJson('/api/v1/permissions');

        $response->assertStatus(403);
    }

    public function test_it_syncs_role_permissions()
    {
        $role = Role::create([
            'name' => 'sync_role',
            'display_name' => 'Sync Role',
        ]);

        $permissions = Permission::where('resource', 'users')->get();

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/roles/{$role->id}/permissions", [
                'permissions' => $permissions->pluck('id')->toArray(),
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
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

    public function test_it_rejects_invalid_permission_ids()
    {
        $role = Role::create([
            'name' => 'bad_sync_role',
            'display_name' => 'Bad Sync Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/roles/{$role->id}/permissions", [
                'permissions' => ['00000000-0000-0000-0000-000000000000'],
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('permissions.0');
    }

    public function test_it_lists_role_permissions()
    {
        $adminRole = Role::where('name', 'admin')->firstOrFail();

        $response = $this->actingAs($this->adminUser())
            ->getJson("/api/v1/roles/{$adminRole->id}/permissions");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'display_name', 'resource', 'action'],
                ],
                'links',
                'meta',
            ]);
    }

    public function test_it_syncs_user_roles()
    {
        $user = User::factory()->create();

        $role = Role::create([
            'name' => 'custom_role',
            'display_name' => 'Custom Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$user->id}/roles", [
                'roles' => [$role->id],
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'display_name', 'is_system'],
                ],
                'message',
            ]);

        $this->assertCount(1, $user->fresh()->roles);
        $this->assertTrue($user->fresh()->hasRole('custom_role'));
    }

    public function test_it_removes_user_roles()
    {
        $user = User::factory()->create();

        $role = Role::create([
            'name' => 'temp_role',
            'display_name' => 'Temp Role',
        ]);

        $user->roles()->sync([$role->id]);
        $this->assertCount(1, $user->fresh()->roles);

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$user->id}/roles", [
                'roles' => [],
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(0, 'data');

        $this->assertCount(0, $user->fresh()->roles);
    }

    public function test_it_rejects_invalid_role_ids()
    {
        $user = User::factory()->create();

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$user->id}/roles", [
                'roles' => ['00000000-0000-0000-0000-000000000000'],
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('roles.0');
    }

    public function test_it_prevents_self_role_assignment()
    {
        $admin = $this->adminUser();

        $role = Role::create([
            'name' => 'other_role',
            'display_name' => 'Other Role',
        ]);

        $response = $this->actingAs($admin)
            ->putJson("/api/v1/users/{$admin->id}/roles", [
                'roles' => [$role->id],
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');

        $this->assertFalse($admin->fresh()->hasRole('other_role'));
    }

    public function test_it_preserves_existing_system_roles_when_syncing()
    {
        $target = User::factory()->create();
        $target->assignRole('viewer');

        $custom = Role::create([
            'name' => 'extra_role',
            'display_name' => 'Extra Role',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$target->id}/roles", [
                'roles' => [$custom->id],
            ]);

        $response->assertStatus(200);

        $names = $target->fresh()->roles->pluck('name')->sort()->values()->all();
        $this->assertSame(['extra_role', 'viewer'], $names);
    }

    public function test_it_prevents_stripping_system_roles_by_omission()
    {
        $target = User::factory()->create();
        $target->assignRole('admin');

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$target->id}/roles", [
                'roles' => [],
            ]);

        $response->assertStatus(200);

        $this->assertTrue($target->fresh()->hasRole('admin'));
    }

    public function test_it_prevents_assigning_system_roles_to_users()
    {
        $user = User::factory()->create();
        $adminRole = Role::where('name', 'admin')->firstOrFail();

        $response = $this->actingAs($this->adminUser())
            ->putJson("/api/v1/users/{$user->id}/roles", [
                'roles' => [$adminRole->id],
            ]);

        $response->assertStatus(403)
            ->assertJsonPath('status', 'error');

        $this->assertCount(0, $user->fresh()->roles);
    }

    public function test_it_requires_permission_to_assign_roles()
    {
        $viewer = User::factory()->create();
        $viewer->assignRole('viewer');

        $target = User::factory()->create();
        $role = Role::create(['name' => 'some_role', 'display_name' => 'Some Role']);

        $response = $this->actingAs($viewer)
            ->putJson("/api/v1/users/{$target->id}/roles", [
                'roles' => [$role->id],
            ]);

        $response->assertStatus(403);
        $this->assertCount(0, $target->fresh()->roles);
    }
}
