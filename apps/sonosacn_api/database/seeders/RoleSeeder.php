<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $adminPermissions = Permission::whereIn('name', [
            'auth.view',
            'auth.me',
            'users.view',
            'users.create',
            'users.update',
            'users.delete',
            'users.status',
            'roles.view',
            'roles.create',
            'roles.update',
            'roles.delete',
            'roles.permissions.sync',
            'permissions.view',
            'users.roles.view',
            'users.roles.sync',
            'documents.view',
            'documents.upload',
            'documents.update',
            'documents.delete',
            'documents.download',
            'documents.manage_categories',
            'documents.manage_storage',
            'documents.view_audit',
        ])->pluck('id');

        $viewerPermissions = Permission::whereIn('name', [
            'auth.view',
            'auth.me',
            'users.view',
            'roles.view',
            'permissions.view',
            'users.roles.view',
            'documents.view',
            'documents.download',
        ])->pluck('id');

        $managerPermissions = Permission::whereIn('name', [
            'auth.view',
            'auth.me',
            'users.view',
            'users.create',
            'users.update',
            'users.status',
            'roles.view',
            'roles.create',
            'roles.update',
            'roles.permissions.sync',
            'permissions.view',
            'users.roles.view',
            'users.roles.sync',
            'documents.view',
            'documents.upload',
            'documents.update',
            'documents.download',
            'documents.manage_categories',
            'documents.view_audit',
        ])->pluck('id');

        $this->createRole('admin', 'admin', 'Administrator', 'Full system access. Can manage all users, roles, and permissions.', true, $adminPermissions);
        $this->createRole('manager', 'manager', 'Manager', 'Can manage users and roles, but cannot delete roles or users.', true, $managerPermissions);
        $this->createRole('viewer', 'viewer', 'Viewer', 'Read-only access to users, roles, and permissions.', true, $viewerPermissions);
    }

    private function createRole(string $name, string $slug, string $displayName, string $description, bool $isSystem, $permissions): Role
    {
        $exists = Role::where('name', $name)->exists();
        if ($exists) {
            $role = Role::where('name', $name)->first();
            $role->permissions()->sync($permissions);

            return $role;
        }
        $role = new Role([
            'name' => $name,
            'slug' => $slug,
            'display_name' => $displayName,
            'description' => $description,
            'is_system' => $isSystem,
        ]);
        if (empty($role->id)) {
            $role->id = (string) Str::uuid();
        }
        $role->save();
        $role->permissions()->sync($permissions);

        return $role;
    }
}
