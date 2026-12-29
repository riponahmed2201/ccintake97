<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Member;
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
        $query = SupportTicket::with(['user', 'assignedAgent'])
            ->latest();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('ticket_no', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        if ($priority = $request->input('priority')) {
            $query->where('priority', $priority);
        }

        $perPage = (int) $request->input('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $tickets = $query->paginate($perPage)->withQueryString();

        return Inertia::render('admin/tickets/index', [
            'tickets' => $tickets,
            // Only loaded when the "Create Ticket" form is opened.
            'members' => Inertia::optional(fn () => Member::with(['user:id,name', 'college:id,short_name'])
                ->whereHas('user')
                ->get()
                ->map(fn (Member $m) => [
                    'id' => $m->id,
                    'name' => $m->user->name,
                    'college' => $m->college?->short_name,
                    'cadet_no' => $m->college_cadet_no,
                ])
                ->sortBy('name', SORT_NATURAL | SORT_FLAG_CASE)
                ->values()),
            'filters' => array_merge(
                $request->only(['search', 'status', 'priority']),
                ['per_page' => (string) $perPage]
            ),
        ]);
    }

    /** Opens a ticket for a member, e.g. after they asked for help by phone. */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'member_id' => 'required|exists:members,id',
            'category' => 'required|in:general,membership,event,business,technical,other',
            'priority' => 'required|in:low,medium,high,urgent',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
            ...SupportTicketMessage::IMAGE_RULES,
        ], ['member_id.required' => 'Choose a member.'] + SupportTicketMessage::IMAGE_MESSAGES);

        $owner = Member::whereKey($validated['member_id'])->firstOrFail()->user_id;

        $ticket = DB::transaction(function () use ($request, $validated, $owner) {
            $ticket = SupportTicket::create([
                'ticket_no' => SupportTicket::nextNumber(),
                'user_id' => $owner,
                'category' => $validated['category'],
                'priority' => $validated['priority'],
                'subject' => $validated['subject'],
                'status' => 'open',
            ]);

            SupportTicketMessage::create([
                'ticket_id' => $ticket->id,
                'sender_id' => $request->user()->id,
                'message' => $validated['message'],
                'attachments' => SupportTicketMessage::storeImages($request->file('attachments', []), $ticket),
                'is_internal_note' => false,
            ]);

            TicketNotifier::owner($ticket, $request->user()->id, "Support Team opened ticket {$ticket->ticket_no} for you: {$ticket->subject}");

            return $ticket;
        });

        AuditLog::log('ticket.created_by_admin', 'tickets', $ticket->id, [], $ticket->toArray());

        return redirect()->route('admin.tickets.show', $ticket->id)->with('success', "Ticket {$ticket->ticket_no} created.");
    }

    public function show(int $id): Response
    {
        $ticket = SupportTicket::with(['user.member.college', 'user.member.profile', 'assignedAgent', 'messages.sender'])
            ->findOrFail($id);
        $member = $ticket->user?->member;

        return Inertia::render('admin/tickets/show', [
            'ticket' => $ticket,
            // Who is asking. Null when the account has no member record.
            'member' => $member ? [
                'id' => $member->id,
                'member_code' => $member->member_code,
                'membership_status' => $member->membership_status,
                'verification_status' => $member->verification_status,
                'college' => $member->college?->name,
                'cadet_name' => $member->profile?->cadet_name,
                'cadet_no' => $member->college_cadet_no,
                'house_name' => $member->house_name,
                'batch_no' => $member->profile?->college_batch_no,
            ] : null,
            'ticketCount' => SupportTicket::where('user_id', $ticket->user_id)->count(),
        ]);
    }

    public function attachment(int $id, int $message, int $index): StreamedResponse
    {
        return SupportTicketMessage::where('ticket_id', $id)->findOrFail($message)->attachmentResponse($index);
    }

    public function reply(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'message' => 'required|string',
            'is_internal_note' => 'boolean',
        ]);

        $ticket = SupportTicket::findOrFail($id);

        SupportTicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => auth()->id(),
            'message' => $request->input('message'),
            'is_internal_note' => $request->boolean('is_internal_note'),
        ]);

        if (! $request->boolean('is_internal_note') && $ticket->status === 'open') {
            $ticket->update(['status' => 'waiting_member']);
        }

        // A new answer on a resolved ticket gives the member the full period again.
        if (! $request->boolean('is_internal_note') && $ticket->status === 'resolved') {
            $ticket->forceFill(['resolved_at' => now()])->save();
        }

        // Internal notes are never announced to the member.
        if (! $request->boolean('is_internal_note')) {
            TicketNotifier::owner($ticket, $request->user()->id, "Support Team replied on your ticket {$ticket->ticket_no}: {$ticket->subject}");
        }

        return back()->with('success', 'Reply sent successfully.');
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'status' => 'required|in:open,in_progress,waiting_member,resolved,closed',
        ]);

        $ticket = SupportTicket::findOrFail($id);
        $previous = $ticket->status;
        $ticket->update(['status' => $request->input('status')]);

        if ($previous !== $ticket->status) {
            $label = $ticket->status === 'waiting_member' ? 'Waiting for you' : ucfirst(str_replace('_', ' ', $ticket->status));
            TicketNotifier::owner($ticket, $request->user()->id, "Your ticket {$ticket->ticket_no} is now \"{$label}\": {$ticket->subject}");
        }

        AuditLog::log('ticket.status_updated', 'tickets', $ticket->id, ['status' => $previous], ['status' => $request->input('status')]);

        return back()->with('success', "Ticket status updated to {$request->input('status')}.");
    }
}
