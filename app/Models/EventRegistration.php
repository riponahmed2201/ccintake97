<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventRegistration extends Model
{
    protected $fillable = [
        'event_id',
        'member_id',
        'status',
        'guest_count',
        'special_requirements',
        'qr_token',
        'checked_in_at',
        'checked_in_by',
    ];

    protected $casts = [
        'guest_count' => 'integer',
        'checked_in_at' => 'datetime',
    ];

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return BelongsTo<Member, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /** @return BelongsTo<User, $this> */
    public function checkedInBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    /** @return HasMany<EventGuest, $this> */
    public function guests(): HasMany
    {
        return $this->hasMany(EventGuest::class, 'registration_id');
    }
}
