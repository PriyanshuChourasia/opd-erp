<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Document extends Model
{
    use HasFactory, SoftDeletes;

    public const VISIBILITY_PRIVATE = 'private';

    public const VISIBILITY_RESTRICTED = 'restricted';

    public const VISIBILITY_ORGANIZATION = 'organization';

    public const VISIBILITIES = [
        self::VISIBILITY_PRIVATE,
        self::VISIBILITY_RESTRICTED,
        self::VISIBILITY_ORGANIZATION,
    ];

    public const TYPES = [
        'general',
        'patient',
        'medical_image',
        'report',
        'consent',
        'invoice',
    ];

    public const STATUS_ACTIVE = 'active';

    public const STATUS_ARCHIVED = 'archived';

    public const STATUSES = [
        self::STATUS_ACTIVE,
        self::STATUS_ARCHIVED,
    ];

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'original_filename',
        'display_name',
        'mime_type',
        'extension',
        'size_bytes',
        'disk',
        'storage_key',
        'checksum_sha256',
        'category_id',
        'document_type',
        'visibility',
        'owner_id',
        'resource_type',
        'resource_id',
        'status',
        'version',
        'metadata',
    ];

    /**
     * Internal storage coordinates must never leak into API responses.
     */
    protected $hidden = [
        'storage_key',
        'disk',
    ];

    protected $casts = [
        'size_bytes' => 'integer',
        'version' => 'integer',
        'metadata' => 'array',
    ];

    protected static function booted(): void
    {
        static::creating(function (Document $document) {
            if (empty($document->id)) {
                $document->id = (string) Str::uuid();
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(DocumentCategory::class, 'category_id');
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(DocumentVersion::class)->orderByDesc('version');
    }

    public function audits(): HasMany
    {
        return $this->hasMany(DocumentAudit::class)->latest('created_at');
    }

    public function accessGrants(): HasMany
    {
        return $this->hasMany(DocumentAccess::class);
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    /**
     * Resource-level visibility. Permission checks are applied separately by the
     * policy and route middleware; this answers only "may this actor see this
     * particular document?".
     */
    public function isAccessibleBy(User $user): bool
    {
        if ($this->owner_id === $user->id) {
            return true;
        }

        if ($user->hasRole('admin')) {
            return true;
        }

        if ($this->visibility === self::VISIBILITY_ORGANIZATION) {
            return true;
        }

        if ($this->visibility === self::VISIBILITY_RESTRICTED) {
            return $this->accessGrants()->where('user_id', $user->id)->exists();
        }

        return false;
    }
}
