<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SupportTicketMessage extends Model
{
    protected $fillable = [
        'ticket_id',
        'sender_id',
        'message',
        'attachments',
        'is_internal_note',
    ];

    protected $casts = [
        'attachments' => 'array',
        'is_internal_note' => 'boolean',
    ];

    public const IMAGE_RULES = [
        'attachments' => 'nullable|array|max:5',
        'attachments.*' => 'file|mimes:jpg,jpeg,png,webp|max:2048',
    ];

    public const IMAGE_MESSAGES = ['attachments.*.max' => 'Each image must be smaller than 2 MB.'];

    /**
     * Saves a message's images on the private disk: only the ticket's owner and the admins can
     * open them.
     *
     * @param  array<int, UploadedFile>  $files
     * @return list<string>|null
     */
    public static function storeImages(array $files, SupportTicket $ticket): ?array
    {
        $paths = array_map(function (UploadedFile $file) use ($ticket): string {
            $path = $file->store("ticket-attachments/{$ticket->id}", 'local');
            if ($path === false) {
                throw new \RuntimeException('The uploaded image could not be stored.');
            }

            return $path;
        }, array_values($files));

        return $paths ?: null;
    }

    /** Streams one attached image from the private disk. Callers check who may see the message. */
    public function attachmentResponse(int $index): StreamedResponse
    {
        $path = $this->attachments[$index] ?? null;
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path);
    }

    /** @return BelongsTo<SupportTicket, $this> */
    public function ticket(): BelongsTo
    {
        return $this->belongsTo(SupportTicket::class);
    }

    /** @return BelongsTo<User, $this> */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}
