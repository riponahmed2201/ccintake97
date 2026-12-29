import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Send } from 'lucide-react';
import MemberLayout from '@/layouts/member-layout';
import { Button } from '@/components/ui/button';
import { TicketAttachments } from '@/components/tickets/attachments';
import { ImagePicker } from '@/components/tickets/image-picker';
import {
    categoryLabel,
    formatDate,
    StatusBadge,
} from '@/components/tickets/meta';
import { assetUrl } from '@/lib/utils';
import type { AuthUser, SupportTicket } from '@/types';

interface TicketShowProps {
    ticket: SupportTicket;
}

export default function MemberTicketShow({ ticket }: TicketShowProps) {
    const authUserId = (
        usePage().props as unknown as { auth?: { user?: AuthUser } }
    ).auth?.user?.id;
    const form = useForm({ message: '', attachments: [] as File[] });
    const [preparing, setPreparing] = useState(false);
    const attachmentError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('attachments'),
    )?.[1];
    const busy = form.processing || preparing;

    const handleReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (busy || !form.data.message.trim()) return;

        form.post(`/member/tickets/${ticket.id}/reply`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <MemberLayout
            title={`Ticket #${ticket.ticket_no}`}
            breadcrumbs={[
                { title: 'Help & Support', href: '/member/tickets' },
                { title: ticket.ticket_no },
            ]}
        >
            <Head title={`Ticket ${ticket.ticket_no} - CCINTAKE97.COM`} />

            <div className="w-full overflow-hidden rounded-xl border border-[#F1F1F4] bg-white shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]">
                <header className="flex items-center justify-between gap-3 border-b border-[#F1F1F4] px-4 py-3.5 sm:px-6">
                    <h1 className="text-[17px] font-semibold text-[#071437]">
                        Ticket Details
                    </h1>
                    <Link
                        href="/member/tickets"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1B84FF] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#006AE6]"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back
                    </Link>
                </header>

                <dl className="grid grid-cols-2 gap-4 border-b border-[#F1F1F4] bg-[#FCFCFC] px-4 py-4 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_2fr_1fr]">
                    {(
                        [
                            [
                                'Subject',
                                ticket.subject,
                                'col-span-2 lg:col-span-1',
                            ],
                            ['Status', <StatusBadge status={ticket.status} />],
                            ['Ticket #', ticket.ticket_no],
                            [
                                'Category',
                                categoryLabel(ticket.category),
                                'col-span-2 lg:col-span-1',
                            ],
                            ['Opened on', formatDate(ticket.created_at)],
                        ] as [string, React.ReactNode, string?][]
                    ).map(([label, value, className]) => (
                        <div
                            key={label}
                            className={`min-w-0 ${className ?? ''}`}
                        >
                            <dt className="text-[12px] font-medium text-[#78829D]">
                                {label}
                            </dt>
                            <dd className="mt-1 text-[13.5px] font-semibold break-words text-[#071437]">
                                {value}
                            </dd>
                        </div>
                    ))}
                </dl>

                <ul className="divide-y divide-[#F1F1F4]">
                    {ticket.messages?.map((msg) => {
                        const isMe = msg.sender_id === authUserId;
                        const name = msg.sender?.name ?? 'Support Team';

                        return (
                            <li
                                key={msg.id}
                                // The team's answers are tinted so they stand out.
                                className={`flex items-start gap-3 px-4 py-5 sm:px-6 ${isMe ? '' : 'bg-[#F8FAFF]'}`}
                            >
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-[13px] font-semibold text-white ${isMe ? 'bg-[#1B84FF]' : 'bg-[#1B1B29]'}`}
                                >
                                    {msg.sender?.avatar_path ? (
                                        <img
                                            src={assetUrl(
                                                `/storage/${msg.sender.avatar_path}`,
                                            )}
                                            alt=""
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        name.charAt(0)
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                        <span className="text-[13.5px] font-semibold text-[#071437]">
                                            {isMe ? 'You' : name}
                                        </span>
                                        {!isMe && (
                                            <span className="rounded bg-[#EAFFF1] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0E7A33]">
                                                Support Team
                                            </span>
                                        )}
                                        <span className="text-[12px] text-[#99A1B7]">
                                            {new Date(
                                                msg.created_at,
                                            ).toLocaleString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 max-w-3xl text-[14px] leading-relaxed break-words whitespace-pre-wrap text-[#252F4A]">
                                        {msg.message}
                                    </p>
                                    <TicketAttachments
                                        baseUrl={`/member/tickets/${ticket.id}/attachments/${msg.id}`}
                                        count={msg.attachments?.length ?? 0}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>

                {ticket.status === 'closed' ? (
                    <p className="border-t border-[#F1F1F4] px-4 py-5 text-center text-[13px] text-[#4B5675] sm:px-6">
                        This ticket is closed. If you need more help, please{' '}
                        <Link
                            href="/member/tickets"
                            className="font-semibold text-[#1B84FF] hover:underline"
                        >
                            create a new ticket
                        </Link>
                        .
                    </p>
                ) : (
                    <form
                        onSubmit={handleReply}
                        className="border-t border-[#F1F1F4] p-4 sm:px-6 sm:py-5"
                    >
                        {ticket.status === 'resolved' && (
                            <p className="mb-3 rounded-lg bg-[#FFF8DD] px-3.5 py-2.5 text-[12.5px] text-[#92400E]">
                                This ticket is marked resolved. If you still
                                have the problem, send a reply and it will open
                                again.
                                {ticket.closes_at &&
                                    ` With no reply, it closes on ${formatDate(ticket.closes_at)}.`}
                            </p>
                        )}
                        <div className="rounded-lg border border-[#DBDFE9] transition-shadow focus-within:border-[#1B84FF] focus-within:ring-[3px] focus-within:ring-[#1B84FF]/10">
                            <textarea
                                rows={3}
                                required
                                aria-label="Your reply"
                                placeholder="Write a reply..."
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                                className="block w-full resize-y rounded-t-lg bg-transparent px-3.5 py-3 text-[13.5px] text-[#071437] outline-none placeholder:text-[#99A1B7]"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F1F4] px-2 py-2">
                                <ImagePicker
                                    compact
                                    files={form.data.attachments}
                                    onChange={(files) =>
                                        form.setData('attachments', files)
                                    }
                                    onBusyChange={setPreparing}
                                />
                                <Button
                                    type="submit"
                                    disabled={busy}
                                    className="ml-auto h-9 rounded-lg bg-[#1B84FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#006AE6]"
                                >
                                    <Send className="mr-1.5 size-3.5" />
                                    {form.processing ? 'Sending...' : 'Send'}
                                </Button>
                            </div>
                        </div>
                        {(form.errors.message || attachmentError) && (
                            <p className="mt-1.5 text-[11.5px] text-[#F8285A]">
                                {form.errors.message || attachmentError}
                            </p>
                        )}
                    </form>
                )}
            </div>
        </MemberLayout>
    );
}
