<?php

namespace App\Models;

use App\Support\PublicUrl;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * A photo shown in the "Our story" section of the home and About pages.
 * Managed in Admin → Our Story Photos.
 */
class StoryPhoto extends Model
{
    /** How many story photos one college may have. */
    public const MAX_PER_COLLEGE = 10;

    protected $fillable = [
        'college_id',
        'title',
        'place_label',
        'image_path',
        'width',
        'height',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'college_id' => 'integer',
        'width' => 'integer',
        'height' => 'integer',
        'display_order' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $appends = ['image_url'];

    /**
     * A path starting with "/" is a file bundled in public/; anything else is an admin upload on the
     * public disk.
     */
    public function getImageUrlAttribute(): string
    {
        $path = $this->image_path;

        if (preg_match('#^(https?:)?//#', $path)) {
            return $path;
        }

        return str_starts_with($path, '/') ? PublicUrl::asset($path) : PublicUrl::storage($path) ?? '';
    }

    /** True when the picture file is available, so a missing upload never shows as a broken image. */
    public function fileExists(): bool
    {
        $path = $this->image_path;

        if (preg_match('#^(https?:)?//#', $path)) {
            return true;
        }

        return str_starts_with($path, '/')
            ? is_file(public_path(ltrim($path, '/')))
            : Storage::disk('public')->exists($path);
    }

    /**
     * Active photos for the public site, in the order set in the admin panel.
     *
     * @return array<int, array{id: int, title: string, place: string, src: string, width: int|null, height: int|null}>
     */
    public static function forSite(): array
    {
        return static::query()
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('id')
            ->get()
            ->filter(fn (StoryPhoto $p): bool => $p->fileExists())
            ->map(fn (StoryPhoto $p): array => [
                'id' => $p->id,
                'title' => $p->title,
                'place' => $p->place_label ?? '',
                'src' => $p->image_url,
                'width' => $p->width,
                'height' => $p->height,
            ])
            ->values()
            ->all();
    }

    /** @param  Builder<StoryPhoto>  $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('display_order')->orderBy('id');
    }
}
