<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class DocumentVersion extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'document_id',
        'version',
        'original_filename',
        'mime_type',
        'extension',
        'size_bytes',
        'disk',
        'storage_key',
        'checksum_sha256',
        'created_by',
    ];

    protected $hidden = [
        'storage_key',
        'disk',
    ];

    protected $casts = [
        'version' => 'integer',
        'size_bytes' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (DocumentVersion $version) {
            if (empty($version->id)) {
                $version->id = (string) Str::uuid();
            }
        });
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
