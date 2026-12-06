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
            'permission_count' => $this->when(
                $this->relationLoaded('permissions') || array_key_exists('permissions_count', $this->getAttributes()),
                fn () => $this->permissions_count ?? $this->permissions->count(),
            ),
            'member_count' => $this->when(isset($this->users_count), fn () => (int) $this->users_count),
            'permissions' => PermissionResource::collection($this->whenLoaded('permissions')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
