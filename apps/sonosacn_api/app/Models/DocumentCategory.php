<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class DocumentCategory extends Model
{
    use HasFactory;

    protected $keyType = 'string';

    public $incrementing = false;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'allowed_mime_types',
        'max_file_size_kb',
        'is_active',
    ];

    protected $casts = [
        'allowed_mime_types' => 'array',
        'max_file_size_kb' => 'integer',
        'is_active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (DocumentCategory $category) {
            if (empty($category->id)) {
                $category->id = (string) Str::uuid();
            }
        });

        static::saving(function (DocumentCategory $category) {
            if (empty($category->slug)) {
                $category->slug = Str::slug($category->name);
            }
        });
    }

    public function documents(): HasMany
    {
        return $this->hasMany(Document::class, 'category_id');
    }

    /**
     * Categories may narrow the global allow-list but never widen it.
     *
     * @return array<int, string>
     */
    public function effectiveMimeTypes(): array
    {
        $global = (array) config('documents.allowed_mimes', []);
        $allowed = $this->allowed_mime_types;

        if (! is_array($allowed) || $allowed === []) {
            return array_values($global);
        }

        return array_values(array_intersect($global, array_map('strtolower', $allowed)));
    }

    /**
     * Categories may lower the global size ceiling but never raise it.
     */
    public function effectiveMaxFileSizeKb(): int
    {
        $global = (int) config('documents.max_file_size_kb', 20480);

        if (! is_int($this->max_file_size_kb) || $this->max_file_size_kb <= 0) {
            return $global;
        }

        return min($global, $this->max_file_size_kb);
    }
}
