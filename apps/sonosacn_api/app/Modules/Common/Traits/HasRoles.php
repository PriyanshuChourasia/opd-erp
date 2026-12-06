<?php

namespace App\Modules\Common\Traits;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphToMany;
use Illuminate\Support\Collection;

trait HasRoles
{
    public function roles(): BelongsToMany
    {
        return $this->morphToMany(
            Role::class,
            'model',
            'model_has_roles',
            'model_id',
            'role_id'
        );
    }

    public function permissions(): MorphToMany
    {
        return $this->morphToMany(
            Permission::class,
            'model',
            'model_has_permissions',
            'model_id',
            'permission_id'
        );
    }

    public function hasRole(string $roleName): bool
    {
        return $this->roles->contains('name', $roleName);
    }

    public function hasAnyRole(array $roleNames): bool
    {
        foreach ($roleNames as $name) {
            if ($this->hasRole($name)) {
                return true;
            }
        }

        return false;
    }

    public function hasPermission(string $permissionName): bool
    {
        foreach ($this->getAllPermissions() as $permission) {
            if ($permission->name === $permissionName) {
                return true;
            }
        }

        return false;
    }

    public function hasAnyPermission(array $permissionNames): bool
    {
        $permissionSet = $this->getAllPermissions()->pluck('name')->toArray();

        foreach ($permissionNames as $name) {
            if (in_array($name, $permissionSet, true)) {
                return true;
            }
        }

        return false;
    }

    public function getAllPermissions(): Collection
    {
        return $this->permissions->merge(
            $this->roles->flatMap(fn (Role $role) => $role->permissions)
        )->unique('id');
    }

    public function assignRole(string $roleName): bool
    {
        $role = Role::where('name', $roleName)->first();

        if (! $role) {
            return false;
        }

        $this->roles()->syncWithoutDetaching([$role->id]);

        return true;
    }

    public function syncRoles(array $roleNames): void
    {
        $roles = Role::whereIn('name', $roleNames)->pluck('id');

        $this->roles()->sync($roles);
    }
}
