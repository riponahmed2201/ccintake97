<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

class Member extends Model
{
    use SoftDeletes;

    public const CADET_NO_TAKEN = 'This cadet number is already registered for this college. Contact the admin if it is yours.';

    /**
     * The uniqueness rule for saving an existing member. It only applies when their college or number
     * changes, so a clash that was already on file does not block unrelated edits.
     *
     * @return list<Unique>
     */
    public function cadetNoRules(?int $collegeId, ?string $cadetNo): array
    {
        $unchanged = $collegeId === $this->college_id && $cadetNo === $this->college_cadet_no;

        return $collegeId && ! $unchanged ? [self::uniqueCadetNo($collegeId, $this->id)] : [];
    }

    /** A cadet number belongs to one member within a college. */
    public static function uniqueCadetNo(int $collegeId, ?int $ignoreId = null): Unique
    {
        return Rule::unique('members', 'college_cadet_no')
            ->where('college_id', $collegeId)
            ->ignore($ignoreId)
            ->withoutTrashed();
    }

    protected $fillable = [
        'user_id',
        'member_code',
        'college_id',
        'college_cadet_no',
        'intake_year',
        'house_name',
        'house_color',
        'membership_status',
        'verification_status',
        'approved_at',
        'verified_at',
        'suspended_at',
        'suspension_reason',
    ];

    protected $casts = [
        'intake_year' => 'integer',
        'approved_at' => 'datetime',
        'verified_at' => 'datetime',
        'suspended_at' => 'datetime',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<College, $this> */
    public function college(): BelongsTo
    {
        return $this->belongsTo(College::class);
    }

    /** @return HasOne<MemberProfile, $this> */
    public function profile(): HasOne
    {
        return $this->hasOne(MemberProfile::class);
    }

    /** @return HasMany<MemberPrivacySetting, $this> */
    public function privacySettings(): HasMany
    {
        return $this->hasMany(MemberPrivacySetting::class);
    }

    /** @return HasMany<MembershipApplication, $this> */
    public function applications(): HasMany
    {
        return $this->hasMany(MembershipApplication::class);
    }

    /** @return HasMany<MembershipVerification, $this> */
    public function verifications(): HasMany
    {
        return $this->hasMany(MembershipVerification::class);
    }

    /** @return HasMany<MemberConnection, $this> */
    public function connectionsRequested(): HasMany
    {
        return $this->hasMany(MemberConnection::class, 'requester_id');
    }

    /** @return HasMany<MemberConnection, $this> */
    public function connectionsReceived(): HasMany
    {
        return $this->hasMany(MemberConnection::class, 'addressee_id');
    }

    /** @return HasMany<MemberFavorite, $this> */
    public function favorites(): HasMany
    {
        return $this->hasMany(MemberFavorite::class);
    }

    /** @return HasOne<MentorshipProfile, $this> */
    public function mentorshipProfile(): HasOne
    {
        return $this->hasOne(MentorshipProfile::class);
    }

    /** @return HasMany<MentorshipRequest, $this> */
    public function mentorshipRequestsSent(): HasMany
    {
        return $this->hasMany(MentorshipRequest::class, 'mentee_id');
    }

    /** @return HasMany<MentorshipRequest, $this> */
    public function mentorshipRequestsReceived(): HasMany
    {
        return $this->hasMany(MentorshipRequest::class, 'mentor_id');
    }

    /** @return HasMany<EventRegistration, $this> */
    public function eventRegistrations(): HasMany
    {
        return $this->hasMany(EventRegistration::class);
    }

    /** @return HasMany<Business, $this> */
    public function businesses(): HasMany
    {
        return $this->hasMany(Business::class, 'owner_member_id');
    }

    /** @return HasMany<CommitteeMember, $this> */
    public function committeeMemberships(): HasMany
    {
        return $this->hasMany(CommitteeMember::class);
    }

    /** @return HasMany<InitiativeParticipant, $this> */
    public function initiativeParticipations(): HasMany
    {
        return $this->hasMany(InitiativeParticipant::class);
    }

    /** @return HasMany<MediaSubmission, $this> */
    public function mediaSubmissions(): HasMany
    {
        return $this->hasMany(MediaSubmission::class);
    }
}
