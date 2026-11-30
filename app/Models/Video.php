<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Video extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'file_path',
        'original_name',
        'mime_type',
        'size',
        'thumbnail_path',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by')->withTrashed();
    }

    public function requests(): HasMany
    {
        return $this->hasMany(VideoRequest::class);
    }

    public function accesses(): HasMany
    {
        return $this->hasMany(VideoAccess::class);
    }

    public function thumbnailUrl(): ?string
    {
        if (! $this->thumbnail_path) {
            return null;
        }

        $version = $this->updated_at?->timestamp ?? '';

        return route('videos.thumbnail', $this).($version !== '' ? '?v='.$version : '');
    }

    /**
     * @return array{id: ?int, title: ?string, deleted: bool}
     */
    public function toSummary(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'deleted' => (bool) $this->trashed(),
        ];
    }

    /**
     * @return array{id: ?int, title: ?string, deleted: bool}
     */
    public static function summaryFor(?self $video): array
    {
        return $video?->toSummary() ?? [
            'id' => null,
            'title' => null,
            'deleted' => false,
        ];
    }
}
