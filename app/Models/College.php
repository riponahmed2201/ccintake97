<?php

namespace App\Models;

use App\Support\PublicUrl;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class College extends Model
{
    protected $fillable = [
        'name',
        'short_name',
        'slug',
        'website',
        'ex_cadet_association_url',
        'established_year',
        'location',
        'description',
        'tagline',
        'intake_number',
        'cadet_count',
        'logo_path',
        'cover_image_path',
        'is_participating',
        'display_order',
    ];

    protected $appends = ['logo_url', 'cover_image_url'];

    protected $casts = [
        'is_participating' => 'boolean',
        'established_year' => 'integer',
        'intake_number' => 'integer',
        'cadet_count' => 'integer',
        'display_order' => 'integer',
    ];

    /**
     * Choices for a member's college picker: the participating colleges, plus the one the
     * member already belongs to, so it never shows as blank after being switched off.
     *
     * @return Collection<int, College>
     */
    public static function selectableFor(?int $currentId): Collection
    {
        return self::query()
            ->where('is_participating', true)
            ->when($currentId, fn ($query) => $query->orWhere('id', $currentId))
            ->orderBy('display_order')
            ->get(['id', 'name', 'short_name', 'display_order', 'intake_number']);
    }

    /**
     * Public URL of the crest, relative to the site root so it works on any host.
     *
     * An admin-uploaded crest wins. If that file is missing from storage (a fresh server, or
     * uploads not copied across) the crest bundled with the app in public/images/college-logos
     * is used instead, so the logo never shows as a broken image.
     */
    public function getLogoUrlAttribute(): ?string
    {
        if ($this->logo_path && Storage::disk('public')->exists($this->logo_path)) {
            return PublicUrl::storage($this->logo_path);
        }

        if ($this->short_name) {
            $bundled = 'images/college-logos/'.strtoupper($this->short_name).'.png';
            if (is_file(public_path($bundled))) {
                return PublicUrl::asset($bundled);
            }
        }

        return null;
    }

    /**
     * The college's main picture (shown on the colleges page, home page tiles and "Our story").
     *
     * A path starting with "/" is a file bundled with the app (public/…); anything else is an
     * admin upload on the public disk. When the upload is missing the site falls back to its
     * built-in photo, so this returns null instead of a broken URL.
     */
    public function getCoverImageUrlAttribute(): ?string
    {
        $path = $this->cover_image_path;

        if (! $path) {
            return null;
        }

        if (str_starts_with($path, '/')) {
            return is_file(public_path(ltrim($path, '/'))) ? PublicUrl::asset($path) : null;
        }

        return Storage::disk('public')->exists($path) ? PublicUrl::storage($path) : null;
    }

    /** @return HasMany<CollegeHouse, $this> */
    public function houses(): HasMany
    {
        return $this->hasMany(CollegeHouse::class)->orderBy('display_order')->orderBy('id');
    }

    /** @return HasMany<Member, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(Member::class);
    }

    /** @return HasMany<MembershipApplication, $this> */
    public function applications(): HasMany
    {
        return $this->hasMany(MembershipApplication::class, 'declared_college_id');
    }
}
