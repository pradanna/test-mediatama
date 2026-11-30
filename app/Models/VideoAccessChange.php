<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VideoAccessChange extends Model
{
    use HasFactory;

    public const UPDATED_AT = null;

    protected $fillable = [
        'video_access_id',
        'changed_by',
        'old_starts_at',
        'old_ends_at',
        'new_starts_at',
        'new_ends_at',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'old_starts_at' => 'datetime',
            'old_ends_at' => 'datetime',
            'new_starts_at' => 'datetime',
            'new_ends_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function access(): BelongsTo
    {
        return $this->belongsTo(VideoAccess::class, 'video_access_id');
    }

    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by')->withTrashed();
    }
}
