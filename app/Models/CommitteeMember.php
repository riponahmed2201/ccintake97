<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CommitteeMember extends Model
{
    protected $fillable = [
        'committee_id',
        'member_id',
        'position_title',
        'role_type',
        'display_order',
        'start_date',
        'end_date',
    ];

    protected $casts = [
        'display_order' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    /** @return BelongsTo<Committee, $this> */
    public function committee(): BelongsTo
    {
        return $this->belongsTo(Committee::class);
    }

    /** @return BelongsTo<Member, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }
}
