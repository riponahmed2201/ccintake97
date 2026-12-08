<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Document extends Model
{
    protected $fillable = [
        'title',
        'description',
        'category',
        'file_path',
        'file_size',
        'visibility',
        'is_published',
        'version',
        'uploaded_by',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'is_published' => 'boolean',
    ];

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
