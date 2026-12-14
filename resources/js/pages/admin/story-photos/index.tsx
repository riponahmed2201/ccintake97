import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { checkImageSize } from '@/lib/utils';

interface StoryPhoto {
    id: number;
    title: string;
    place_label: string | null;
    image_url: string;
    display_order: number;
    is_active: boolean;
    file_missing: boolean;
}

const fieldClass =
    'h-10 w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none outline-none transition-all duration-200 placeholder:!text-[#99A1B7] hover:!border-[#C4CADA] focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:!text-[#071437]';
const labelClass = 'mb-1.5 block text-[12.5px] font-semibold text-[#071437]';

export default function StoryPhotosIndex({ photos }: { photos: StoryPhoto[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<StoryPhoto | null>(null);
    const [title, setTitle] = useState('');
    const [place, setPlace] = useState('');
    const [order, setOrder] = useState('1');
    const [active, setActive] = useState(true);
    const [image, setImage] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const activeCount = photos.filter((p) => p.is_active).length;

    const openCreate = () => {
        setEditing(null);
        setTitle('');
        setPlace('');
        setOrder(String(photos.length + 1));
        setActive(true);
        setImage(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (p: StoryPhoto) => {
        setEditing(p);
        setTitle(p.title);
        setPlace(p.place_label ?? '');
        setOrder(String(p.display_order));
        setActive(p.is_active);
        setImage(null);
        setErrors({});
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        const fd = new FormData();
        fd.append('title', title);
        fd.append('place_label', place);
        fd.append('display_order', order);
        fd.append('is_active', active ? '1' : '0');
        if (image) fd.append('image', image);

        router.post(
            editing
                ? `/admin/story-photos/${editing.id}`
                : '/admin/story-photos',
            fd,
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onError: (errs) => setErrors(errs),
                onSuccess: () => setOpen(false),
            },
        );
    };

    const remove = (p: StoryPhoto) => {
        if (!confirm(`Delete "${p.title}"?`)) return;
        router.delete(`/admin/story-photos/${p.id}`, { preserveScroll: true });
    };

    const toggle = (p: StoryPhoto) => {
        const fd = new FormData();
        fd.append('title', p.title);
        fd.append('place_label', p.place_label ?? '');
        fd.append('display_order', String(p.display_order));
        fd.append('is_active', p.is_active ? '0' : '1');
        router.post(`/admin/story-photos/${p.id}`, fd, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout
            title="Our Story Photos"
            breadcrumbs={[
                { title: 'Website & CMS' },
                { title: 'Our Story Photos' },
            ]}
        >
            <Head title="Our Story Photos - CCINTAKE 97 Admin" />

            <div className="w-full space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                            Our Story Photos
                        </h1>
                        <p className="mt-1 max-w-2xl text-[13px] text-[#78829D]">
                            The cadet photographs in the &ldquo;Our story&rdquo;
                            slideshow on the home and About pages. They play in
                            the order below, uncropped, and each different Label
                            (for example MCC) gets its own filter button. If
                            every photo is switched off, the college pictures
                            are shown instead.
                        </p>
                    </div>
                    <Button
                        type="button"
                        onClick={openCreate}
                        className="h-10 cursor-pointer gap-2 rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                    >
                        <Plus className="size-4" /> Add photo
                    </Button>
                </div>

                <div className="text-[12.5px] font-medium text-[#4B5675]">
                    {activeCount} of {photos.length} photos shown on the website
                </div>

                {photos.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#DBDFE9] bg-white p-14 text-center text-[13px] text-[#78829D]">
                        No story photos yet. The college pictures are shown
                        until you add one.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {photos.map((p) => (
                            <div
                                key={p.id}
                                className={`overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgba(7,20,55,0.03)] ${p.is_active ? 'border-[#F1F1F4]' : 'border-dashed border-[#DBDFE9] opacity-70'}`}
                            >
                                <div className="relative aspect-[4/3] bg-[#F1F1F4]">
                                    {p.file_missing ? (
                                        <div className="flex size-full items-center justify-center px-4 text-center text-[12px] font-semibold text-rose-600">
                                            Picture file is missing. Replace it.
                                        </div>
                                    ) : (
                                        <img
                                            src={p.image_url}
                                            alt=""
                                            loading="lazy"
                                            className="size-full object-cover"
                                        />
                                    )}
                                    <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                                        #{p.display_order}
                                    </span>
                                </div>
                                <div className="space-y-2 p-3.5">
                                    <div>
                                        <div className="truncate text-[13.5px] font-semibold text-[#071437]">
                                            {p.title}
                                        </div>
                                        <div className="truncate text-[12px] text-[#78829D]">
                                            {p.place_label || 'No label'}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#4B5675]">
                                            <Checkbox
                                                checked={p.is_active}
                                                onCheckedChange={() =>
                                                    toggle(p)
                                                }
                                                className="size-4 rounded-[5px] !border-[#DBDFE9] !bg-white data-[state=checked]:!border-[#1B84FF] data-[state=checked]:!bg-[#1B84FF] data-[state=checked]:!text-white"
                                            />
                                            Shown
                                        </label>
                                        <div className="flex gap-1">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => openEdit(p)}
                                                aria-label={`Edit ${p.title}`}
                                                className="h-8 cursor-pointer px-2 text-[#4B5675]"
                                            >
                                                <Edit2 className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => remove(p)}
                                                aria-label={`Delete ${p.title}`}
                                                className="h-8 cursor-pointer px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Dialog open={open} onOpenChange={(o) => !o && setOpen(false)}>
                <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] shadow-[0_20px_50px_-12px_rgba(7,20,55,0.18)] sm:max-w-lg">
                    <DialogHeader className="shrink-0 border-b border-[#F1F1F4] bg-[#FCFCFC] px-6 py-5">
                        <DialogTitle className="text-[16px] font-bold text-[#071437]">
                            {editing ? 'Edit Story Photo' : 'Add Story Photo'}
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={submit}
                        className="flex min-h-0 flex-1 flex-col"
                    >
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5">
                            <div>
                                <label className={labelClass}>Caption</label>
                                <Input
                                    className={fieldClass}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. In the classroom"
                                    maxLength={160}
                                    required
                                />
                                {errors.title && (
                                    <p className="mt-1 text-[11.5px] text-rose-600">
                                        {errors.title}
                                    </p>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>
                                        Label (optional)
                                    </label>
                                    <Input
                                        className={fieldClass}
                                        value={place}
                                        onChange={(e) =>
                                            setPlace(e.target.value)
                                        }
                                        placeholder="e.g. MCC"
                                        maxLength={60}
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Order</label>
                                    <Input
                                        className={fieldClass}
                                        type="number"
                                        min={0}
                                        max={999}
                                        value={order}
                                        onChange={(e) =>
                                            setOrder(e.target.value)
                                        }
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>
                                    {editing
                                        ? 'Replace Photo (optional)'
                                        : 'Photo'}
                                </label>
                                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#DBDFE9] bg-[#FCFCFC] p-4 text-[12.5px] font-medium text-[#4B5675] hover:border-[#1B84FF] hover:text-[#1B84FF]">
                                    <Upload className="size-4" />
                                    <span>
                                        {image
                                            ? image.name
                                            : 'Choose image file (max 5 MB)'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={(e) =>
                                            setImage(
                                                checkImageSize(
                                                    e.target.files?.[0],
                                                ),
                                            )
                                        }
                                        required={!editing}
                                    />
                                </label>
                                {errors.image && (
                                    <p className="mt-1 text-[11.5px] text-rose-600">
                                        {errors.image}
                                    </p>
                                )}
                            </div>
                            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-[#071437]">
                                <Checkbox
                                    checked={active}
                                    onCheckedChange={(c) =>
                                        setActive(c === true)
                                    }
                                    className="size-4.5 rounded-[5px] !border-[#DBDFE9] !bg-white data-[state=checked]:!border-[#1B84FF] data-[state=checked]:!bg-[#1B84FF] data-[state=checked]:!text-white"
                                />
                                Show on the website
                            </label>
                        </div>
                        <DialogFooter className="shrink-0 gap-2 border-t border-[#F1F1F4] bg-[#FCFCFC] px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                                className="h-9 cursor-pointer rounded-lg !border-[#DBDFE9] !bg-white px-4 text-[13px] font-semibold !text-[#4B5675]"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={saving}
                                className="h-9 cursor-pointer rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                            >
                                {saving
                                    ? 'Saving...'
                                    : editing
                                      ? 'Save Photo'
                                      : 'Add Photo'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
