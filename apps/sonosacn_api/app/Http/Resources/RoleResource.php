<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'display_name' => $this->display_name,
            'description' => $this->description,
            'is_system' => (bool) $this->is_system,
            'permission_count' => $this->when($request->routeIs('roles.permissions.index') || $request->has('include_permissions'), $this->permissions->count()),
        ];
    }
}
