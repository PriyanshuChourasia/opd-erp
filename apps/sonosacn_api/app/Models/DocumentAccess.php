<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class DocumentAccess extends Model
{
    protected $table = 'document_access';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'document_id',
        'user_id',
        'granted_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (DocumentAccess $access) {
            if (empty($access->id)) {
                $access->id = (string) Str::uuid();
            }
        });
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function grantedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'granted_by');
    }
}
