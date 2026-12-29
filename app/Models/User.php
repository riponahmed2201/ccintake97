<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasRoles, Notifiable, PasskeyAuthenticatable, SoftDeletes, TwoFactorAuthenticatable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'account_status',
        'is_demo',
        'last_activity_at',
        'avatar_path',
        'managed_college_id',
    ];

    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_activity_at' => 'datetime',
            'is_demo' => 'boolean',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /** @return HasOne<Member, $this> */
    public function member(): HasOne
    {
        return $this->hasOne(Member::class);
    }

    /**
     * What a new member still has to fill in before the rest of the portal opens. These are
     * the same details that send the application to the Secretariat. Staff, and members the
     * Secretariat has already approved or verified, are never held back.
     *
     * @return list<string>
     */
    public function missingProfileDetails(): array
    {
        $member = $this->member;

        if (! $member
            || $member->membership_status === 'approved'
            || $member->verification_status === 'verified'
            || $this->hasRole('super_admin')
            || $this->can('admin.access')) {
            return [];
        }

        return $this->unfilledProfileDetails();
    }

    /**
     * The essential details that are still blank, whatever the member's status.
     *
     * @return list<string>
     */
    public function unfilledProfileDetails(): array
    {
        $member = $this->member;

        return array_keys(array_filter([
            'Mobile number' => blank($this->phone),
            'College' => blank($member?->college_id),
            'Cadet name' => blank($member?->profile?->cadet_name),
            'Cadet number' => blank($member?->college_cadet_no),
        ]));
    }

    /** @return HasMany<SupportTicket, $this> */
    public function supportTickets(): HasMany
    {
        return $this->hasMany(SupportTicket::class);
    }

    /** @return HasMany<AuditLog, $this> */
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }

    /** @return BelongsTo<College, $this> */
    public function managedCollege(): BelongsTo
    {
        return $this->belongsTo(College::class, 'managed_college_id');
    }

    /** A college admin with no wider admin rights: they only look after their college's gallery. */
    public function isCollegeGalleryAdmin(): bool
    {
        return $this->hasRole('college_admin')
            && ! $this->hasRole('super_admin')
            && ! $this->can('admin.access');
    }

    /** Top accounts can only be changed by their own level or above, so staff cannot take them over. */
    public function canManageAccount(User $target): bool
    {
        if ($this->hasRole('super_admin')) {
            return true;
        }

        if ($target->hasRole('super_admin')) {
            return false;
        }

        return ! $target->hasRole('association_admin') || $this->hasRole('association_admin');
    }

    /** Switches between the member roles without touching any staff role the account also holds. */
    public function setMemberRole(string $role): void
    {
        $this->removeRole(...array_diff(['regular_member', 'verified_member'], [$role]));
        $this->assignRole($role);
    }
}
