<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'name',
        'slug',
        'display_name',
        'description',
        'is_system',
    ];

    protected $casts = [
        'is_system' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Role $role) {
            if (empty($role->id)) {
                $role->id = (string) \Illuminate\Support\Str::uuid();
            }
        });

        static::saving(function (Role $role) {
            if (empty($role->slug)) {
                $role->slug = strtolower(preg_replace('/[^a-zA-Z0-9\\s]/', '', $role->name));
                $role->slug = implode('-', array_filter(explode(' ', $role->slug)));
            }
        });
    }

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(
            Permission::class,
            'role_permission',
            'role_id',
            'permission_id'
        );
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(
            config('auth.providers.users.model', App::class),
            'model_has_roles',
            'role_id',
            'model_id'
        )->where('model_type', self::class === \App\Models\Role::class ? \App\Models\Role::class : config('auth.providers.users.model', App::class));
    }
}
