import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ImagePicker } from '@/components/tickets/image-picker';
import { TICKET_CATEGORIES } from '@/components/tickets/meta';

export type TicketMember = {
    id: number;
    name: string;
    college: string | null;
    cadet_no: string | null;
};

const fieldClass =
    'w-full rounded-md border border-[#DBDFE9] bg-[#FCFCFC] px-3 py-2 text-[13px] text-[#071437] outline-none placeholder:text-[#99A1B7] focus:border-[#1B84FF] focus:bg-white focus:ring-[3px] focus:ring-[#1B84FF]/10';

const triggerClass = `${fieldClass} !h-10 cursor-pointer !shadow-none`;

const menuClass =
    'z-[60] rounded-xl !border-[#F1F1F4] !bg-white p-1 !text-[#071437]';

const itemClass =
    'cursor-pointer rounded-lg text-[13px] text-[#071437] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF]';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const describe = (member: TicketMember) =>
    [member.college, member.cadet_no && `No. ${member.cadet_no}`]
        .filter(Boolean)
        .join(' · ');

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <span className="mb-1.5 block text-[12.5px] font-semibold text-[#071437]">
                {label}
            </span>
            {children}
            {error && (
                <p className="mt-1 text-[11.5px] text-[#F8285A]">{error}</p>
            )}
        </div>
    );
}

/** "Create Ticket" button and form: an admin opens a ticket on a member's behalf. */
export function CreateTicketDialog({ members }: { members?: TicketMember[] }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [preparing, setPreparing] = useState(false);
    const form = useForm({
        member_id: '',
        category: 'general',
        priority: 'medium',
        subject: '',
        message: '',
        attachments: [] as File[],
    });

    const selected = members?.find((m) => String(m.id) === form.data.member_id);
    const term = search.trim().toLowerCase();
    const matches = term
        ? (members ?? [])
              .filter((m) =>
                  `${m.name} ${describe(m)}`.toLowerCase().includes(term),
              )
              .slice(0, 8)
        : [];
    const attachmentError = Object.entries(form.errors).find(([key]) =>
        key.startsWith('attachments'),
    )?.[1];
    const busy = form.processing || preparing;

    const show = () => {
        setOpen(true);
        if (!members) router.reload({ only: ['members'] });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        form.post('/admin/tickets', { preserveScroll: true });
    };

    return (
        <>
            <Button
                type="button"
                onClick={show}
                className="h-9.5 self-start rounded-lg bg-[#1B84FF] px-4 text-[12.5px] font-semibold text-white hover:bg-[#006AE6] sm:self-auto"
            >
                <Plus className="mr-1.5 size-3.5" /> Create Ticket
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] sm:max-w-lg">
                    <DialogHeader className="border-b border-[#F1F1F4] px-6 py-5">
                        <DialogTitle className="text-[16px] font-semibold text-[#071437]">
                            Create Ticket for a Member
                        </DialogTitle>
                        <DialogDescription className="text-[12.5px] text-[#78829D]">
                            The member will see it in their portal and get a
                            notification.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4 px-6 py-5">
                        <Field label="Member *" error={form.errors.member_id}>
                            {selected ? (
                                <div className="flex items-center justify-between gap-3 rounded-md border border-[#1B84FF]/30 bg-[#F1F6FF] px-3 py-2">
                                    <span className="min-w-0 text-[13px]">
                                        <span className="font-semibold">
                                            {selected.name}
                                        </span>
                                        <span className="ml-2 text-[#78829D]">
                                            {describe(selected)}
                                        </span>
                                    </span>
                                    <button
                                        type="button"
                                        aria-label="Choose another member"
                                        onClick={() =>
                                            form.setData('member_id', '')
                                        }
                                        className="cursor-pointer text-[#78829D] hover:text-[#F8285A]"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <input
                                        aria-label="Search member"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        // Enter must not submit while searching.
                                        onKeyDown={(e) =>
                                            e.key === 'Enter' &&
                                            e.preventDefault()
                                        }
                                        placeholder={
                                            members
                                                ? 'Type a name, college or cadet number'
                                                : 'Loading members...'
                                        }
                                        className={fieldClass}
                                    />
                                    {term && members && (
                                        <ul className="mt-1 max-h-48 overflow-y-auto rounded-md border border-[#DBDFE9]">
                                            {matches.length === 0 && (
                                                <li className="px-3 py-2 text-[13px] text-[#78829D]">
                                                    No member found.
                                                </li>
                                            )}
                                            {matches.map((m) => (
                                                <li key={m.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            form.setData(
                                                                'member_id',
                                                                String(m.id),
                                                            );
                                                            setSearch('');
                                                        }}
                                                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-[13px] hover:bg-[#F1F6FF]"
                                                    >
                                                        <span className="font-semibold">
                                                            {m.name}
                                                        </span>
                                                        <span className="text-[#78829D]">
                                                            {describe(m)}
                                                        </span>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </>
                            )}
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                            <Field
                                label="Category *"
                                error={form.errors.category}
                            >
                                <Select
                                    value={form.data.category}
                                    onValueChange={(v) =>
                                        form.setData('category', v)
                                    }
                                >
                                    <SelectTrigger className={triggerClass}>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className={menuClass}>
                                        {TICKET_CATEGORIES.map((c) => (
                                            <SelectItem
                                                key={c.value}
                                                value={c.value}
                                                className={itemClass}
                                            >
                                                {c.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                            <Field
                                label="Priority *"
                                error={form.errors.priority}
                            >
                                <Select
                                    value={form.data.priority}
                                    onValueChange={(v) =>
                                        form.setData('priority', v)
                                    }
                                >
                                    <SelectTrigger
                                        className={`${triggerClass} capitalize`}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className={menuClass}>
                                        {PRIORITIES.map((p) => (
                                            <SelectItem
                                                key={p}
                                                value={p}
                                                className={`${itemClass} capitalize`}
                                            >
                                                {p}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        </div>

                        <Field label="Subject *" error={form.errors.subject}>
                            <input
                                required
                                maxLength={255}
                                aria-label="Subject"
                                value={form.data.subject}
                                onChange={(e) =>
                                    form.setData('subject', e.target.value)
                                }
                                className={fieldClass}
                            />
                        </Field>
                        <Field label="Message *" error={form.errors.message}>
                            <textarea
                                required
                                rows={4}
                                aria-label="Message"
                                value={form.data.message}
                                onChange={(e) =>
                                    form.setData('message', e.target.value)
                                }
                                className={fieldClass}
                            />
                        </Field>
                        <Field label="Images" error={attachmentError}>
                            <ImagePicker
                                files={form.data.attachments}
                                onChange={(files) =>
                                    form.setData('attachments', files)
                                }
                                onBusyChange={setPreparing}
                            />
                        </Field>

                        <DialogFooter className="border-t border-[#F1F1F4] pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                                className="h-9.5 rounded-lg border-[#DBDFE9] !bg-white px-4 text-[12.5px] font-semibold text-[#4B5675]"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={busy}
                                className="h-9.5 rounded-lg bg-[#1B84FF] px-5 text-[12.5px] font-semibold text-white hover:bg-[#006AE6]"
                            >
                                {form.processing
                                    ? 'Creating...'
                                    : 'Create Ticket'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
