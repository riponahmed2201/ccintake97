import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Send, Shield } from 'lucide-react';
import { categoryLabel, formatDate } from '@/components/tickets/meta';
import { assetUrl } from '@/lib/utils';
import { TicketAttachments } from '@/components/tickets/attachments';
import type { SupportTicket } from '@/types';

interface TicketShowProps {
    ticket: SupportTicket & {
        user?: { phone?: string | null; avatar_path?: string | null };
    };
    member: {
        id: number;
        member_code: string | null;
        membership_status: string;
        verification_status: string;
        college: string | null;
        cadet_name: string | null;
        cadet_no: string | null;
        house_name: string | null;
        intake_no: number | null;
    } | null;
    ticketCount: number;
}

const selectTriggerClass =
    '!h-9 w-full cursor-pointer rounded-md !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[12.5px] font-semibold !text-[#071437] !shadow-none transition-all duration-200 hover:!border-[#C4CADA] hover:!bg-[#FCFCFC] focus-visible:!border-[#1B84FF] focus-visible:!bg-white focus-visible:!ring-[3px] focus-visible:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:hover:!bg-[#FCFCFC]';

const selectMenuClass =
    'z-[60] rounded-xl !border-[#F1F1F4] !bg-white p-1 !text-[#071437] shadow-[0_12px_32px_-8px_rgba(7,20,55,0.16)] dark:!bg-white dark:!text-[#071437]';

const selectItemClass =
    'cursor-pointer rounded-lg py-2 pr-8 pl-2.5 text-[13px] text-[#071437] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF] dark:text-[#071437]';

const priorityPill = (priority: string) => {
    if (priority === 'urgent' || priority === 'high')
        return 'bg-rose-50 text-rose-700';
    if (priority === 'medium') return 'bg-amber-50 text-amber-700';
    return 'bg-[#F5F5F7] text-[#4B5675]';
};

const STATUSES = [
    ['open', 'Open'],
    ['in_progress', 'In Progress'],
    ['waiting_member', 'Waiting for Member'],
    ['resolved', 'Resolved'],
    ['closed', 'Closed'],
];

function Detail({
    label,
    value,
    className = '',
}: {
    label: string;
    value: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`min-w-0 ${className}`}>
            <dt className="text-[12px] font-medium text-[#78829D]">{label}</dt>
            <dd className="mt-1 text-[13.5px] font-semibold break-words text-[#071437]">
                {value || '—'}
            </dd>
        </div>
    );
}

export default function TicketShow({
    ticket,
    member,
    ticketCount,
}: TicketShowProps) {
    const [replyText, setReplyText] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleReply = (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyText.trim()) return;
        setSubmitting(true);

        router.post(
            `/admin/tickets/${ticket.id}/reply`,
            {
                message: replyText,
                is_internal_note: isInternal,
            },
            {
                preserveScroll: true,
                onSuccess: () => setReplyText(''),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleStatusChange = (status: string) => {
        router.put(
            `/admin/tickets/${ticket.id}/status`,
            { status },
            { preserveScroll: true },
        );
    };

    return (
        <AdminLayout
            title={`Ticket #${ticket.ticket_no}`}
            breadcrumbs={[
                { title: 'Support Tickets', href: '/admin/tickets' },
                { title: ticket.ticket_no },
            ]}
        >
            <Head title={`Ticket ${ticket.ticket_no} - ccIntake97 Admin`} />

            <div className="w-full overflow-hidden rounded-xl border border-[#F1F1F4] bg-white shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]">
                <header className="flex items-center justify-between gap-3 border-b border-[#F1F1F4] px-4 py-3.5 sm:px-6">
                    <h1 className="text-[17px] font-semibold text-[#071437]">
                        Ticket Details
                    </h1>
                    <Link
                        href="/admin/tickets"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1B84FF] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#006AE6]"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back
                    </Link>
                </header>

                {/* Who raised it */}
                <section
                    aria-label="Member"
                    className="border-b border-[#F1F1F4] px-4 py-5 sm:px-6"
                >
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F1F6FF] text-[20px] font-semibold text-[#1B84FF]">
                            {ticket.user?.avatar_path ? (
                                <img
                                    src={assetUrl(
                                        `/storage/${ticket.user.avatar_path}`,
                                    )}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : (
                                ticket.user?.name?.charAt(0)
                            )}
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[16px] font-semibold text-[#071437]">
                                    {ticket.user?.name}
                                </span>
                                {member && (
                                    <span
                                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${member.verification_status === 'verified' ? 'bg-[#EAFFF1] text-[#0E7A33]' : 'bg-[#FFF8DD] text-[#B45309]'}`}
                                    >
                                        {member.verification_status}
                                    </span>
                                )}
                            </div>
                            <p className="text-[12.5px] text-[#78829D]">
                                {member
                                    ? member.member_code || 'No member code yet'
                                    : 'Not a member account'}
                                {' · '}
                                {ticketCount}{' '}
                                {ticketCount === 1 ? 'ticket' : 'tickets'} in
                                total
                            </p>
                        </div>
                        {member && (
                            <Link
                                href={`/admin/members/${member.id}`}
                                className="inline-flex h-9 items-center rounded-lg border border-[#DBDFE9] px-3.5 text-[12.5px] font-semibold text-[#4B5675] transition-colors hover:border-[#1B84FF]/40 hover:text-[#1B84FF]"
                            >
                                View Profile
                            </Link>
                        )}
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                        {member && (
                            <>
                                <Detail
                                    label="Cadet college"
                                    value={member.college}
                                    className="col-span-2 lg:col-span-1"
                                />
                                <Detail
                                    label="Cadet name"
                                    value={member.cadet_name}
                                />
                                <Detail
                                    label="Cadet number"
                                    value={member.cadet_no}
                                />
                                <Detail
                                    label="House"
                                    value={member.house_name}
                                />
                                <Detail
                                    label="College intake no"
                                    value={member.intake_no}
                                />
                            </>
                        )}
                        <Detail
                            label="Mobile"
                            value={
                                ticket.user?.phone && (
                                    <a
                                        href={`tel:${ticket.user.phone}`}
                                        className="hover:text-[#1B84FF]"
                                    >
                                        {ticket.user.phone}
                                    </a>
                                )
                            }
                        />
                        <Detail
                            label="Email"
                            className="col-span-2"
                            value={
                                ticket.user?.email && (
                                    <a
                                        href={`mailto:${ticket.user.email}`}
                                        className="hover:text-[#1B84FF]"
                                    >
                                        {ticket.user.email}
                                    </a>
                                )
                            }
                        />
                    </dl>
                </section>

                {/* The ticket itself */}
                <section
                    aria-label="Ticket"
                    className="grid grid-cols-2 gap-4 border-b border-[#F1F1F4] bg-[#FCFCFC] px-4 py-4 sm:px-6 lg:grid-cols-[2fr_1fr_2fr_1fr_1.4fr]"
                >
                    <dl className="contents">
                        <Detail
                            label="Subject"
                            value={ticket.subject}
                            className="col-span-2 lg:col-span-1"
                        />
                        <Detail label="Ticket #" value={ticket.ticket_no} />
                        <Detail
                            label="Category"
                            value={categoryLabel(ticket.category)}
                        />
                        <Detail
                            label="Priority"
                            value={
                                <span
                                    className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${priorityPill(ticket.priority)}`}
                                >
                                    {ticket.priority}
                                </span>
                            }
                        />
                    </dl>
                    <div className="col-span-2 lg:col-span-1">
                        <span className="text-[12px] font-medium text-[#78829D]">
                            Status · opened {formatDate(ticket.created_at)}
                        </span>
                        <Select
                            value={ticket.status}
                            onValueChange={handleStatusChange}
                        >
                            <SelectTrigger
                                aria-label="Status"
                                className={`${selectTriggerClass} mt-1`}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={selectMenuClass}>
                                {STATUSES.map(([value, label]) => (
                                    <SelectItem
                                        key={value}
                                        value={value}
                                        className={selectItemClass}
                                    >
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </section>

                <ul className="divide-y divide-[#F1F1F4]">
                    {ticket.messages?.map((msg) => {
                        const fromMember = msg.sender_id === ticket.user_id;

                        return (
                            <li
                                key={msg.id}
                                className={`flex items-start gap-3 px-4 py-5 sm:px-6 ${msg.is_internal_note ? 'bg-[#FFFBEB]' : fromMember ? '' : 'bg-[#F8FAFF]'}`}
                            >
                                <span
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white ${msg.is_internal_note ? 'bg-amber-600' : fromMember ? 'bg-[#1B84FF]' : 'bg-[#1B1B29]'}`}
                                >
                                    {msg.is_internal_note ? (
                                        <Shield className="size-4" />
                                    ) : (
                                        msg.sender?.name?.charAt(0)
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                        <span className="text-[13.5px] font-semibold text-[#071437]">
                                            {msg.sender?.name}
                                        </span>
                                        <span
                                            className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${msg.is_internal_note ? 'bg-amber-100 text-amber-800' : fromMember ? 'bg-[#F1F6FF] text-[#1B84FF]' : 'bg-[#EAFFF1] text-[#0E7A33]'}`}
                                        >
                                            {msg.is_internal_note
                                                ? 'Internal note'
                                                : fromMember
                                                  ? 'Member'
                                                  : 'Support Team'}
                                        </span>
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
                                        baseUrl={`/admin/tickets/${ticket.id}/attachments/${msg.id}`}
                                        count={msg.attachments?.length ?? 0}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>

                <form
                    onSubmit={handleReply}
                    className="border-t border-[#F1F1F4] p-4 sm:px-6 sm:py-5"
                >
                    <div
                        className={`rounded-lg border transition-shadow focus-within:ring-[3px] ${isInternal ? 'border-amber-300 bg-[#FFFBEB] focus-within:ring-amber-500/15' : 'border-[#DBDFE9] focus-within:border-[#1B84FF] focus-within:ring-[#1B84FF]/10'}`}
                    >
                        <textarea
                            rows={3}
                            required
                            aria-label="Your reply"
                            placeholder={
                                isInternal
                                    ? 'Write a note for the team only...'
                                    : 'Write a reply to the member...'
                            }
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="block w-full resize-y rounded-t-lg bg-transparent px-3.5 py-3 text-[13.5px] text-[#071437] outline-none placeholder:text-[#99A1B7]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F1F4] px-3 py-2">
                            <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#4B5675]">
                                <Checkbox
                                    checked={isInternal}
                                    onCheckedChange={(checked) =>
                                        setIsInternal(Boolean(checked))
                                    }
                                    className="border-[#DBDFE9] data-[state=checked]:border-amber-600 data-[state=checked]:bg-amber-600 data-[state=checked]:text-white"
                                />
                                Internal note (member cannot see it)
                            </label>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className={`ml-auto h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white ${isInternal ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#1B84FF] hover:bg-[#006AE6]'}`}
                            >
                                <Send className="mr-1.5 size-3.5" />
                                {submitting
                                    ? 'Sending...'
                                    : isInternal
                                      ? 'Save Note'
                                      : 'Send Reply'}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
