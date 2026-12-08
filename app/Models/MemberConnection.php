<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MemberConnection extends Model
{
    protected $fillable = [
        'requester_id',
        'addressee_id',
        'status',
    ];

    /** @return BelongsTo<Member, $this> */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'requester_id');
    }

    /** @return BelongsTo<Member, $this> */
    public function addressee(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'addressee_id');
    }
}
