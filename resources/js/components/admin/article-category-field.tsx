import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Check, Pencil, Plus, Settings2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    fieldClass,
    labelClass,
    selectItemClass,
    selectMenuClass,
} from '@/components/admin/photo-ui';

export interface ManagedCategory {
    id: number;
    name: string;
    articles_count: number;
}

const iconButton =
    'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#78829D] hover:bg-[#F1F6FF] hover:text-[#1B84FF] disabled:pointer-events-none disabled:opacity-30';

/**
 * Category picker with a dialog to add, rename and delete categories without leaving the article.
 * The dialog has no <form>: a submit inside it would bubble up and save the article.
 */
export function ArticleCategoryField({
    categories,
    value,
    onChange,
    error,
}: {
    categories: ManagedCategory[];
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);

    const options = {
        preserveScroll: true,
        preserveState: true,
        onStart: () => {
            setBusy(true);
            setMessage('');
        },
        onFinish: () => setBusy(false),
        onError: (errors: Record<string, string>) =>
            setMessage(errors.name ?? ''),
    };

    const add = () => {
        const wanted = name.trim();
        if (!wanted || busy) return;
        router.post(
            '/admin/articles/categories',
            { name: wanted },
            {
                ...options,
                onSuccess: (page) => {
                    setName('');
                    // Pick the new one straight away.
                    const added = (
                        page.props.categories as ManagedCategory[]
                    ).find((c) => c.name === wanted);
                    if (added) onChange(String(added.id));
                },
            },
        );
    };

    const rename = () => {
        if (!editingName.trim() || busy) return;
        router.put(
            `/admin/articles/categories/${editingId}`,
            { name: editingName.trim() },
            { ...options, onSuccess: () => setEditingId(null) },
        );
    };

    const remove = (category: ManagedCategory) => {
        router.delete(`/admin/articles/categories/${category.id}`, {
            ...options,
            onSuccess: () => {
                if (value === String(category.id)) onChange('');
            },
        });
    };

    const onEnter = (action: () => void) => (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            action();
        }
    };

    return (
        <div>
            <label className={labelClass}>Category *</label>
            <div className="flex gap-2">
                <Select value={value} onValueChange={onChange}>
                    <SelectTrigger className={`${fieldClass} !h-10 flex-1`}>
                        <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className={selectMenuClass}>
                        {categories.map((c) => (
                            <SelectItem
                                key={c.id}
                                value={String(c.id)}
                                className={selectItemClass}
                            >
                                {c.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        setMessage('');
                        setEditingId(null);
                        setOpen(true);
                    }}
                    className="h-10 shrink-0 cursor-pointer gap-1.5 rounded-md !border-[#DBDFE9] !bg-white px-3 text-[13px] font-semibold !text-[#4B5675]"
                >
                    <Settings2 className="size-4" /> Manage
                </Button>
            </div>
            {error && (
                <p className="mt-1 text-[11.5px] text-[#F8285A]">{error}</p>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] sm:max-w-md">
                    <DialogHeader className="border-b border-[#F1F1F4] bg-[#FCFCFC] px-6 py-5">
                        <DialogTitle className="text-[16px] font-bold text-[#071437]">
                            Manage Categories
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-2 border-b border-[#F1F1F4] px-6 py-4">
                        <div className="flex gap-2">
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={onEnter(add)}
                                maxLength={60}
                                placeholder="New category name"
                                aria-label="New category name"
                                className={fieldClass}
                            />
                            <Button
                                type="button"
                                onClick={add}
                                disabled={!name.trim() || busy}
                                className="h-10 shrink-0 cursor-pointer gap-1.5 rounded-md bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                            >
                                <Plus className="size-4" /> Add
                            </Button>
                        </div>
                        {message && (
                            <p
                                role="alert"
                                className="text-[12px] text-[#F8285A]"
                            >
                                {message}
                            </p>
                        )}
                    </div>

                    <ul className="min-h-0 flex-1 divide-y divide-[#F1F1F4] overflow-y-auto px-6">
                        {categories.map((c) => (
                            <li
                                key={c.id}
                                className="flex items-center gap-2 py-2.5"
                            >
                                {editingId === c.id ? (
                                    <>
                                        <Input
                                            autoFocus
                                            value={editingName}
                                            onChange={(e) =>
                                                setEditingName(e.target.value)
                                            }
                                            onKeyDown={onEnter(rename)}
                                            maxLength={60}
                                            aria-label={`New name for ${c.name}`}
                                            className={`${fieldClass} !h-8`}
                                        />
                                        <button
                                            type="button"
                                            onClick={rename}
                                            aria-label="Save name"
                                            className={iconButton}
                                        >
                                            <Check className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingId(null)}
                                            aria-label="Cancel renaming"
                                            className={iconButton}
                                        >
                                            <X className="size-4" />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-[13.5px] font-semibold">
                                                {c.name}
                                            </div>
                                            <div className="text-[11.5px] text-[#99A1B7]">
                                                {c.articles_count} article
                                                {c.articles_count === 1
                                                    ? ''
                                                    : 's'}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(c.id);
                                                setEditingName(c.name);
                                                setMessage('');
                                            }}
                                            aria-label={`Rename ${c.name}`}
                                            title="Rename"
                                            className={iconButton}
                                        >
                                            <Pencil className="size-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(c)}
                                            disabled={
                                                c.articles_count > 0 || busy
                                            }
                                            aria-label={`Delete ${c.name}`}
                                            title={
                                                c.articles_count > 0
                                                    ? 'Has articles, cannot be deleted'
                                                    : 'Delete'
                                            }
                                            className={`${iconButton} hover:!bg-[#FFEEF3] hover:!text-[#F8285A]`}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                </DialogContent>
            </Dialog>
        </div>
    );
}
