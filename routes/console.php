<?php

use App\Models\SupportTicket;
use App\Support\TicketNotifier;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('tickets:close-resolved', function () {
    $due = SupportTicket::where('status', 'resolved')
        ->where('resolved_at', '<=', now()->subDays(SupportTicket::AUTO_CLOSE_DAYS))
        ->get();

    foreach ($due as $ticket) {
        $ticket->update(['status' => 'closed']);
        TicketNotifier::owner($ticket, 0, "Your ticket {$ticket->ticket_no} was closed automatically: {$ticket->subject}");
    }

    $this->info("Closed {$due->count()} ticket(s).");
})->purpose('Close resolved tickets that had no reply for '.SupportTicket::AUTO_CLOSE_DAYS.' days');

// Needs the server cron to run "php artisan schedule:run" every minute.
Schedule::command('tickets:close-resolved')->hourly();
