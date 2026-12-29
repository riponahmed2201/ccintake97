<?php

namespace App\Models;

use App\Support\PublicUrl;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;

class GalleryItem extends Model
{
    /** How many photos one college may have. */
    public const MAX_PER_COLLEGE = 10;

    protected $fillable = [
        'college_id',
        'title',
        'place_label',
        'category',
        'image_path',
        'display_order',
        'is_active',
    ];

    protected $casts = [
        'college_id' => 'integer',
        'display_order' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $appends = ['image_url'];

    /** @return BelongsTo<College, $this> */
    public function college(): BelongsTo
    {
        return $this->belongsTo(College::class);
    }

    /**
     * The colleges that appear in a list of gallery rows, for the college filter buttons.
     *
     * @param  Collection<int, covariant array<string, mixed>>  $rows  each with a "college" short name or null
     * @return EloquentCollection<int, College>
     */
    public static function collegesIn(Collection $rows): EloquentCollection
    {
        return College::whereIn('short_name', $rows->pluck('college')->filter()->unique())
            ->orderBy('display_order')
            ->get(['short_name', 'name']);
    }

    public function getImageUrlAttribute(): string
    {
        if (preg_match('#^(https?:)?//#', $this->image_path)) {
            return $this->image_path;
        }

        if (str_starts_with($this->image_path, '/')) {
            return PublicUrl::asset(ltrim($this->image_path, '/'));
        }

        return PublicUrl::asset('storage/'.ltrim($this->image_path, '/'));
    }
}
