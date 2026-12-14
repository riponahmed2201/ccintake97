<?php

namespace App\Models;

use App\Support\PublicUrl;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class CollegeHouse extends Model
{
    protected $fillable = ['college_id', 'name', 'color', 'image_path', 'image_credit', 'display_order'];

    protected $appends = ['image_url'];

    /**
     * The house photo, or null so the site shows the house colour instead. A path starting with "/"
     * is a file bundled in public/; anything else is an admin upload on the public disk. A file
     * that has gone missing is treated as no photo rather than a broken image.
     */
    public function getImageUrlAttribute(): ?string
    {
        $path = $this->image_path;

        if (! $path) {
            return null;
        }

        if (str_starts_with($path, '/')) {
            return is_file(public_path(ltrim($path, '/'))) ? PublicUrl::asset($path) : null;
        }

        return Storage::disk('public')->exists($path) ? PublicUrl::storage($path) : null;
    }

    /** @return BelongsTo<College, $this> */
    public function college(): BelongsTo
    {
        return $this->belongsTo(College::class);
    }
}
