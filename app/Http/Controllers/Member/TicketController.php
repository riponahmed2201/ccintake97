<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Support\TicketNotifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TicketController extends Controller
{
    public function index(Request $request): Response
    {
        $tickets = SupportTicket::with('assignedAgent:id,name')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('member/tickets/index', [
            'tickets' => $tickets,
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $ticket = SupportTicket::with([
            'assignedAgent:id,name',
            // Internal notes are for the admins and must not reach the member's browser.
            'messages' => fn ($query) => $query->where('is_internal_note', false),
            // The member needs a name and a picture, not the admins' contact details.
            'messages.sender:id,name,avatar_path',
        ])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return Inertia::render('member/tickets/show', [
            'ticket' => $ticket,
        ]);
    }

    public function attachment(Request $request, int $id, int $message, int $index): StreamedResponse
    {
        $ticket = SupportTicket::where('user_id', $request->user()->id)->findOrFail($id);

        return SupportTicketMessage::where('ticket_id', $ticket->id)
            ->where('is_internal_note', false)
            ->findOrFail($message)
            ->attachmentResponse($index);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category' => 'required|in:general,membership,event,business,technical,other',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
            'priority' => 'required|in:low,medium,high,urgent',
            ...SupportTicketMessage::IMAGE_RULES,
        ], SupportTicketMessage::IMAGE_MESSAGES);

        $ticketNo = SupportTicket::nextNumber();

        DB::transaction(function () use ($request, $validated, $ticketNo) {
            $ticket = SupportTicket::create([
                'ticket_no' => $ticketNo,
                'user_id' => $request->user()->id,
                'category' => $validated['category'],
                'subject' => $validated['subject'],
                'priority' => $validated['priority'],
                'status' => 'open',
            ]);

            SupportTicketMessage::create([
                'ticket_id' => $ticket->id,
                'sender_id' => $request->user()->id,
                'message' => $validated['message'],
                'attachments' => SupportTicketMessage::storeImages($request->file('attachments', []), $ticket),
                'is_internal_note' => false,
            ]);

            TicketNotifier::admins($ticket, $request->user()->id, "{$request->user()->name} opened ticket {$ticketNo}: {$ticket->subject}");
        });

        return back()->with('success', "Support ticket {$ticketNo} submitted.");
    }

    public function reply(Request $request, int $id): RedirectResponse
    {
        $ticket = SupportTicket::where('user_id', $request->user()->id)->findOrFail($id);

        if ($ticket->status === 'closed') {
            return back()->withErrors(['message' => 'This ticket is closed. Please create a new ticket.']);
        }

        $request->validate(['message' => 'required|string', ...SupportTicketMessage::IMAGE_RULES], SupportTicketMessage::IMAGE_MESSAGES);

        SupportTicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'message' => $request->input('message'),
            'attachments' => SupportTicketMessage::storeImages($request->file('attachments', []), $ticket),
            'is_internal_note' => false,
        ]);

        // The ball is back with the admins.
        if (in_array($ticket->status, ['resolved', 'waiting_member'], true)) {
            $ticket->update(['status' => 'open']);
        }

        TicketNotifier::admins($ticket, $request->user()->id, "{$request->user()->name} replied on ticket {$ticket->ticket_no}: {$ticket->subject}");

        return back()->with('success', 'Message sent.');
    }
}
