<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;
use Ramsey\Uuid\Uuid;

class PersonalAccessToken extends SanctumPersonalAccessToken
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected static function booted(): void
    {
        static::creating(function ($token) {
            if (empty($token->id)) {
                $token->id = Uuid::uuid4()->toString();
            }
        });
    }
}
