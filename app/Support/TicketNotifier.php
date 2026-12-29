<?php

namespace App\Support;

use App\Models\SupportTicket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Puts support ticket events into the notification bell of the member and of the admins. */
class TicketNotifier
{
    /** Tells everyone who handles tickets, except the person who acted. */
    public static function admins(SupportTicket $ticket, int $actorId, string $message): void
    {
        $ids = User::permission('tickets.manage')->where('account_status', 'active')->pluck('id')
            ->reject(fn (int $id) => $id === $actorId);

        foreach ($ids as $id) {
            self::send($id, $ticket, $message, "/admin/tickets/{$ticket->id}");
        }
    }

    /** Tells the ticket's owner, unless they are the one who acted. */
    public static function owner(SupportTicket $ticket, int $actorId, string $message): void
    {
        if ($ticket->user_id !== $actorId) {
            self::send($ticket->user_id, $ticket, $message, "/member/tickets/{$ticket->id}");
        }
    }

    private static function send(int $userId, SupportTicket $ticket, string $message, string $url): void
    {
        DB::table('notifications')->insert([
            'id' => (string) Str::uuid(),
            'type' => 'support_ticket',
            'notifiable_type' => User::class,
            'notifiable_id' => $userId,
            'category' => 'support',
            'data' => json_encode(['message' => $message, 'url' => $url, 'ticket_id' => $ticket->id]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
