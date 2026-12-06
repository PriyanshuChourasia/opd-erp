<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;

class Permission extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'name',
        'slug',
        'display_name',
        'description',
        'resource',
        'action',
    ];

    protected static function booted(): void
    {
        static::creating(function (Permission $permission) {
            if (empty($permission->id)) {
                $permission->id = (string) Str::uuid();
            }
        });

        static::saving(function (Permission $permission) {
            if (empty($permission->slug)) {
                $permission->slug = strtolower(preg_replace('/[^a-zA-Z0-9\\s]/', '', $permission->name));
                $permission->slug = implode('-', array_filter(explode(' ', $permission->slug)));
            }
        });
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(
            Role::class,
            'role_permission',
            'permission_id',
            'role_id'
        );
    }
}
