<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Auth module
            ['name' => 'auth.view', 'display_name' => 'View Auth', 'description' => 'View authentication endpoints', 'resource' => 'auth', 'action' => 'view'],
            ['name' => 'auth.me', 'display_name' => 'View Own Profile', 'description' => 'View own authenticated profile', 'resource' => 'auth', 'action' => 'me'],

            // Users module
            ['name' => 'users.view', 'display_name' => 'View Users', 'description' => 'List and view users', 'resource' => 'users', 'action' => 'view'],
            ['name' => 'users.create', 'display_name' => 'Create Users', 'description' => 'Create new users', 'resource' => 'users', 'action' => 'create'],
            ['name' => 'users.update', 'display_name' => 'Update Users', 'description' => 'Update existing users', 'resource' => 'users', 'action' => 'update'],
            ['name' => 'users.delete', 'display_name' => 'Delete Users', 'description' => 'Delete users', 'resource' => 'users', 'action' => 'delete'],
            ['name' => 'users.status', 'display_name' => 'Change User Status', 'description' => 'Change user active status', 'resource' => 'users', 'action' => 'status'],

            // Roles module
            ['name' => 'roles.view', 'display_name' => 'View Roles', 'description' => 'List and view roles', 'resource' => 'roles', 'action' => 'view'],
            ['name' => 'roles.create', 'display_name' => 'Create Roles', 'description' => 'Create new roles', 'resource' => 'roles', 'action' => 'create'],
            ['name' => 'roles.update', 'display_name' => 'Update Roles', 'description' => 'Update existing roles', 'resource' => 'roles', 'action' => 'update'],
            ['name' => 'roles.delete', 'display_name' => 'Delete Roles', 'description' => 'Delete roles', 'resource' => 'roles', 'action' => 'delete'],
            ['name' => 'roles.permissions.sync', 'display_name' => 'Sync Role Permissions', 'description' => 'Assign and remove permissions from roles', 'resource' => 'roles', 'action' => 'permissions.sync'],

            // Permissions module
            ['name' => 'permissions.view', 'display_name' => 'View Permissions', 'description' => 'List and view permissions', 'resource' => 'permissions', 'action' => 'view'],

            // User roles module
            ['name' => 'users.roles.view', 'display_name' => 'View User Roles', 'description' => 'View roles assigned to users', 'resource' => 'users', 'action' => 'roles.view'],
            ['name' => 'users.roles.sync', 'display_name' => 'Sync User Roles', 'description' => 'Assign and remove roles from users', 'resource' => 'users', 'action' => 'roles.sync'],
        ];

        foreach ($permissions as $perm) {
            $existing = Permission::where('name', $perm['name'])->first();

            if ($existing) {
                // Backfill the stable slug for records seeded before slugs existed.
                if (empty($existing->slug)) {
                    $existing->slug = $perm['name'];
                    $existing->saveQuietly();
                }

                continue;
            }

            $p = new Permission($perm);
            $p->slug = $perm['name'];
            if (empty($p->id)) {
                $p->id = (string) Str::uuid();
            }
            $p->saveQuietly();
        }
    }
}
