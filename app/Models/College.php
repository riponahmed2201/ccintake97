<?php

namespace App\Models;

use App\Support\PublicUrl;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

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

    protected $appends = ['logo_url'];

    protected $casts = [
        'is_participating' => 'boolean',
        'established_year' => 'integer',
        'intake_number' => 'integer',
        'cadet_count' => 'integer',
        'display_order' => 'integer',
    ];

    /**
     * Public URL of the uploaded crest, relative to the site root so it works
     * regardless of which host the site is served from.
     */
    public function getLogoUrlAttribute(): ?string
    {
        return $this->logo_path ? PublicUrl::asset('storage/'.ltrim($this->logo_path, '/')) : null;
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
