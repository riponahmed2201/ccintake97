<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MembershipApplication extends Model
{
    protected $fillable = [
        'application_no',
        'member_id',
        'declared_college_id',
        'declared_cadet_no',
        'reference_name',
        'reference_phone',
        'proof_documents',
        'status',
        'submitted_at',
        'decided_at',
        'decision_note',
    ];

    protected $casts = [
        'proof_documents' => 'array',
        'submitted_at' => 'datetime',
        'decided_at' => 'datetime',
    ];

    /** @return BelongsTo<Member, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /** @return BelongsTo<College, $this> */
    public function declaredCollege(): BelongsTo
    {
        return $this->belongsTo(College::class, 'declared_college_id');
    }

    /** @return HasMany<ApplicationReview, $this> */
    public function reviews(): HasMany
    {
        return $this->hasMany(ApplicationReview::class, 'application_id');
    }
}
