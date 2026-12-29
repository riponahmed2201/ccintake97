<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupportTicket extends Model
{
    /** A resolved ticket nobody answers for this long is closed. */
    public const AUTO_CLOSE_DAYS = 7;

    protected $casts = ['resolved_at' => 'datetime'];

    protected $appends = ['closes_at'];

    protected $fillable = [
        'ticket_no',
        'user_id',
        'category',
        'subject',
        'status',
        'priority',
        'assigned_to',
    ];

    public static function nextNumber(): string
    {
        $next = static::count() + 1;
        // A deleted ticket leaves the count behind the highest number already used.
        do {
            $number = 'TCK97-'.str_pad((string) $next++, 4, '0', STR_PAD_LEFT);
        } while (static::where('ticket_no', $number)->exists());

        return $number;
    }

    protected static function booted(): void
    {
        // The waiting period starts when a ticket becomes resolved and ends if it leaves that state.
        static::saving(function (self $ticket) {
            if ($ticket->isDirty('status')) {
                $ticket->resolved_at = $ticket->status === 'resolved' ? now() : null;
            }
        });
    }

    /** When a resolved ticket will close by itself. */
    public function getClosesAtAttribute(): ?string
    {
        return $this->status === 'resolved'
            ? $this->resolved_at?->copy()->addDays(self::AUTO_CLOSE_DAYS)->toIso8601String()
            : null;
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<User, $this> */
    public function assignedAgent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /** @return HasMany<SupportTicketMessage, $this> */
    public function messages(): HasMany
    {
        return $this->hasMany(SupportTicketMessage::class, 'ticket_id');
    }
}
