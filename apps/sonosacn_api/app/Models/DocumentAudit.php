<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DocumentAudit extends Model
{
    public const ACTION_UPLOADED = 'uploaded';

    public const ACTION_VIEWED = 'viewed';

    public const ACTION_DOWNLOADED = 'downloaded';

    public const ACTION_PREVIEWED = 'previewed';

    public const ACTION_UPDATED = 'updated';

    public const ACTION_REPLACED = 'replaced';

    public const ACTION_DELETED = 'deleted';

    public const ACTION_RESTORED = 'restored';

    public const ACTION_SHARED_LINK = 'shared_link_issued';

    public const ACTION_ACCESS_GRANTED = 'access_granted';

    public const ACTION_ACCESS_REVOKED = 'access_revoked';

    public const ACTION_ACCESS_DENIED = 'access_denied';

    public const OUTCOME_SUCCESS = 'success';

    public const OUTCOME_DENIED = 'denied';

    public const OUTCOME_FAILURE = 'failure';

    protected $keyType = 'string';

    public $incrementing = false;

    /**
     * Audit rows are append-only: only a created timestamp exists.
     */
    public const UPDATED_AT = null;

    protected $fillable = [
        'document_id',
        'actor_id',
        'action',
        'outcome',
        'ip_address',
        'user_agent',
        'request_id',
        'context',
        'created_at',
    ];

    protected $casts = [
        'context' => 'array',
        'created_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (DocumentAudit $audit) {
            if (empty($audit->id)) {
                $audit->id = (string) Str::uuid();
            }
        });
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    /**
     * Persist a security event. Only request context is recorded — never file
     * content, tokens, storage keys or client-supplied metadata blobs.
     *
     * @param  array<string, mixed>  $context
     */
    public static function record(
        string $action,
        ?Document $document = null,
        ?User $actor = null,
        string $outcome = self::OUTCOME_SUCCESS,
        array $context = [],
        ?Request $request = null,
    ): self {
        $request ??= request();

        return self::create([
            'document_id' => $document?->id,
            'actor_id' => $actor?->id,
            'action' => $action,
            'outcome' => $outcome,
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent()
                ? Str::limit((string) $request->userAgent(), 255, '')
                : null,
            'request_id' => $request?->header('X-Request-Id')
                ? Str::limit((string) $request->header('X-Request-Id'), 64, '')
                : null,
            'context' => $context === [] ? null : $context,
            'created_at' => now(),
        ]);
    }
}
