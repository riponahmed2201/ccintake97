import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import MemberLayout from '@/layouts/member-layout';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { LifeBuoy, Plus, ArrowRight } from 'lucide-react';
import { ImagePicker } from '@/components/tickets/image-picker';
import {
    categoryLabel,
    formatDate,
    StatusBadge,
    TICKET_CATEGORIES,
} from '@/components/tickets/meta';
import type { SupportTicket } from '@/types';

interface TicketsIndexProps {
    tickets: {
        data: SupportTicket[];
        current_page: number;
        last_page: number;
        total: number;
        from: number | null;
        to: number | null;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
}

const fieldClass =
    'h-10 w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none outline-none transition-all duration-200 placeholder:!text-[#99A1B7] hover:!border-[#C4CADA] focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:!text-[#071437]';

const selectTriggerClass =
    '!h-10 w-full cursor-pointer rounded-md !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none transition-all duration-200 hover:!border-[#C4CADA] hover:!bg-[#FCFCFC] focus-visible:!border-[#1B84FF] focus-visible:!bg-white focus-visible:!ring-[3px] focus-visible:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:hover:!bg-[#FCFCFC]';

const headClass =
    'px-5 py-3.5 text-[11.5px] font-semibold tracking-wide text-[#78829D] uppercase';

function ErrorText({ message }: { message?: string }) {
    if (!message) return null;
    return <p className="mt-1 text-[11.5px] text-[#F8285A]">{message}</p>;
}

export default function MemberTicketsIndex({ tickets }: TicketsIndexProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const form = useForm({
        category: 'membership',
        subject: '',
        priority: 'medium',
        message: '',
        attachments: [] as File[],
    });
    const [preparing, setPreparing] = useState(false);
    const attachmentError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('attachments'),
    )?.[1];
    const firstNo = tickets.from ?? 1;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.processing || preparing) return;
        form.post('/member/tickets', {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                form.reset();
            },
        });
    };

    return (
        <MemberLayout
            title="Help & Support"
            breadcrumbs={[{ title: 'Help & Support' }]}
        >
            <Head title="Help & Support - CCINTAKE97.COM" />

            <div className="w-full space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-[22px] font-semibold tracking-tight text-[#071437]">
                            Member Support &amp; Inquiries
                        </h1>
                        <p className="mt-1 text-[13px] text-[#78829D]">
                            Contact association administrators for membership
                            assistance, profile verification questions, and
                            technical support.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="h-9 self-start rounded-lg bg-[#1B84FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#006AE6] sm:self-auto"
                    >
                        <Plus className="mr-1.5 size-3.5" /> Create Support
                        Ticket
                    </Button>
                </div>

                {/* Tickets */}
                <div className="overflow-hidden rounded-xl border border-[#F1F1F4] bg-white shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]">
                    {tickets.data.length === 0 ? (
                        <div className="mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center">
                            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-[#F1F6FF] text-[#1B84FF]">
                                <LifeBuoy className="size-5" />
                            </div>
                            <p className="text-[13.5px] font-semibold text-[#071437]">
                                No support tickets yet
                            </p>
                            <p className="mt-1 text-[12.5px] text-[#78829D]">
                                Click &ldquo;Create Support Ticket&rdquo; if you
                                need help from the association team.
                            </p>
                        </div>
                    ) : (
                        <>
                            <ul className="divide-y divide-[#F1F1F4] md:hidden">
                                {tickets.data.map((t, index) => (
                                    <li key={t.id}>
                                        <Link
                                            href={`/member/tickets/${t.id}`}
                                            className="flex gap-3 p-4 hover:bg-[#FCFCFC]"
                                        >
                                            <span className="w-6 shrink-0 text-[13px] font-semibold text-[#78829D]">
                                                {firstNo + index}.
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-start justify-between gap-3">
                                                    <span className="text-[14px] font-semibold break-words text-[#071437]">
                                                        {t.subject}
                                                    </span>
                                                    <StatusBadge
                                                        status={t.status}
                                                    />
                                                </span>
                                                <span className="mt-1 block text-[12.5px] text-[#4B5675]">
                                                    {categoryLabel(t.category)}
                                                </span>
                                                <span className="mt-0.5 block text-[12px] text-[#78829D]">
                                                    {t.ticket_no} ·{' '}
                                                    {formatDate(t.created_at)}
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            <div className="hidden md:block">
                                <Table>
                                    <TableHeader className="bg-[#FCFCFC]">
                                        <TableRow className="border-[#F1F1F4] hover:bg-transparent">
                                            <TableHead
                                                className={`${headClass} w-20 whitespace-nowrap`}
                                            >
                                                SL No
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Ticket #
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Subject
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Category
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Status
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Created
                                            </TableHead>
                                            <TableHead className={headClass}>
                                                Action
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tickets.data.map((t, index) => (
                                            <TableRow
                                                key={t.id}
                                                onClick={() =>
                                                    router.visit(
                                                        `/member/tickets/${t.id}`,
                                                    )
                                                }
                                                className="cursor-pointer border-[#F1F1F4] hover:bg-[#F9FBFF]"
                                            >
                                                <TableCell className="px-5 py-3.5 text-[13px] text-[#4B5675]">
                                                    {firstNo + index}
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-[#071437]">
                                                    {t.ticket_no}
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5 text-[13px] font-semibold whitespace-normal text-[#071437]">
                                                    {t.subject}
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5 text-[12.5px] whitespace-normal text-[#4B5675]">
                                                    {categoryLabel(t.category)}
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5">
                                                    <StatusBadge
                                                        status={t.status}
                                                    />
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5 text-[12.5px] text-[#78829D]">
                                                    {formatDate(t.created_at)}
                                                </TableCell>
                                                <TableCell className="px-5 py-3.5">
                                                    <Link
                                                        href={`/member/tickets/${t.id}`}
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                        className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1B84FF] hover:text-[#006AE6]"
                                                    >
                                                        View Ticket{' '}
                                                        <ArrowRight className="size-3.5" />
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </>
                    )}

                    {tickets.data.length > 0 && (
                        <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F1F4] px-5 py-3.5 text-[12.5px]">
                            <span className="text-[#78829D]">
                                Showing {tickets.from}–{tickets.to} of{' '}
                                {tickets.total}{' '}
                                {tickets.total === 1 ? 'ticket' : 'tickets'}
                            </span>
                            <span className="flex items-center gap-4 font-semibold">
                                {tickets.prev_page_url ? (
                                    <Link
                                        href={tickets.prev_page_url}
                                        className="text-[#1B84FF]"
                                    >
                                        ← Previous
                                    </Link>
                                ) : (
                                    <span className="text-[#C4CADA]">
                                        ← Previous
                                    </span>
                                )}
                                {tickets.next_page_url ? (
                                    <Link
                                        href={tickets.next_page_url}
                                        className="text-[#1B84FF]"
                                    >
                                        Next →
                                    </Link>
                                ) : (
                                    <span className="text-[#C4CADA]">
                                        Next →
                                    </span>
                                )}
                            </span>
                        </nav>
                    )}
                </div>
            </div>

            {/* Create Ticket Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] shadow-[0_20px_50px_-12px_rgba(7,20,55,0.18)] sm:max-w-lg">
                    <DialogHeader className="border-b border-[#F1F1F4] px-6 py-5">
                        <DialogTitle className="text-[16px] font-semibold text-[#071437]">
                            Submit Support Ticket
                        </DialogTitle>
                        <DialogDescription className="mt-1 text-[12.5px] text-[#78829D]">
                            Tell us what you need help with and our committee
                            team will respond shortly.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4 px-6 py-5"
                    >
                        <div>
                            <label className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                                Inquiry Category{' '}
                                <span className="text-[#F8285A]">*</span>
                            </label>
                            <Select
                                value={form.data.category}
                                onValueChange={(v) =>
                                    form.setData('category', v)
                                }
                            >
                                <SelectTrigger className={selectTriggerClass}>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent className="z-[60] rounded-xl !border-[#F1F1F4] !bg-white p-1 !text-[#071437] shadow-[0_12px_32px_-8px_rgba(7,20,55,0.16)] dark:!bg-white dark:!text-[#071437]">
                                    {TICKET_CATEGORIES.map((item) => (
                                        <SelectItem
                                            key={item.value}
                                            value={item.value}
                                            className="cursor-pointer rounded-lg py-2 pr-8 pl-2.5 text-[13px] text-[#071437] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF] dark:text-[#071437]"
                                        >
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <ErrorText message={form.errors.category} />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                                Subject{' '}
                                <span className="text-[#F8285A]">*</span>
                            </label>
                            <Input
                                required
                                placeholder="Summary of your question or issue..."
                                maxLength={255}
                                value={form.data.subject}
                                onChange={(e) =>
                                    form.setData('subject', e.target.value)
                                }
                                className={fieldClass}
                            />
                            <ErrorText message={form.errors.subject} />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                                Message Description{' '}
                                <span className="text-[#F8285A]">*</span>
                            </label>
                            <textarea
                                required
                                rows={4}
                                className={`${fieldClass} h-auto py-2.5`}
                                placeholder="Provide full context so the committee can assist you effectively..."
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                            />
                            <ErrorText message={form.errors.message} />
                        </div>
                        <div>
                            <span className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                                Images
                            </span>
                            <ImagePicker
                                files={form.data.attachments}
                                onChange={(files) =>
                                    form.setData('attachments', files)
                                }
                                onBusyChange={setPreparing}
                            />
                            <ErrorText message={attachmentError} />
                        </div>
                        <DialogFooter className="border-t border-[#F1F1F4] pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateOpen(false)}
                                className="h-9.5 rounded-lg border-[#DBDFE9] !bg-white px-4 text-[12.5px] font-semibold text-[#4B5675] hover:!bg-[#F9F9F9] hover:text-[#071437]"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing || preparing}
                                className="h-9.5 rounded-lg bg-[#1B84FF] px-5 text-[12.5px] font-semibold text-white hover:bg-[#006AE6]"
                            >
                                {form.processing
                                    ? 'Submitting...'
                                    : 'Submit Ticket'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </MemberLayout>
    );
}
