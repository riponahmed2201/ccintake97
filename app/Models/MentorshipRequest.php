<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MentorshipRequest extends Model
{
    protected $fillable = [
        'mentor_id',
        'mentee_id',
        'goals',
        'status',
        'response_note',
    ];

    /** @return BelongsTo<Member, $this> */
    public function mentor(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'mentor_id');
    }

    /** @return BelongsTo<Member, $this> */
    public function mentee(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'mentee_id');
    }
}
