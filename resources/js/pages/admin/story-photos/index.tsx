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
import { Eye, EyeOff, Images, Plus, Search } from 'lucide-react';
import {
    CollegeChips,
    DeletePhotoDialog,
    PhotoCard,
    PhotoDropzone,
    StatCards,
    StatusTabs,
    fieldClass,
    labelClass,
    primaryButtonClass,
    selectItemClass,
    selectMenuClass,
    useImagePicker,
    type PhotoCollege,
} from '@/components/admin/photo-ui';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface StoryPhoto {
    id: number;
    college_id: number | null;
    title: string;
    place_label: string | null;
    image_url: string;
    display_order: number;
    is_active: boolean;
    file_missing: boolean;
}

const NONE = '__none__';

interface StoryPhotosProps {
    photos: StoryPhoto[];
    colleges: PhotoCollege[];
    ownCollegeId: number | null;
    maxPerCollege: number;
    nextOrder: number;
}

export default function StoryPhotosIndex({
    photos,
    colleges,
    ownCollegeId,
    maxPerCollege,
    nextOrder,
}: StoryPhotosProps) {
    const ownCollege = colleges.find((c) => c.id === ownCollegeId);
    const ownCollegeFull = !!ownCollege && ownCollege.photos >= maxPerCollege;
    const [selectedCollege, setSelectedCollege] = useState('');
    const [collegeId, setCollegeId] = useState('');
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [deleting, setDeleting] = useState<StoryPhoto | null>(null);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<StoryPhoto | null>(null);
    const [title, setTitle] = useState('');
    const [place, setPlace] = useState('');
    const [order, setOrder] = useState('1');
    const [active, setActive] = useState(true);
    const picker = useImagePicker();
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const activeCount = photos.filter((p) => p.is_active).length;
    const term = search.trim().toLowerCase();
    const visiblePhotos = photos.filter(
        (p) =>
            (!selectedCollege || String(p.college_id) === selectedCollege) &&
            (status === 'all' || p.is_active === (status === 'shown')) &&
            (!term ||
                `${p.title} ${p.place_label ?? ''}`
                    .toLowerCase()
                    .includes(term)),
    );
    const filtering = !!(selectedCollege || term || status !== 'all');

    const openCreate = () => {
        setEditing(null);
        setTitle('');
        setPlace('');
        setOrder(String(nextOrder));
        setCollegeId(selectedCollege);
        setActive(true);
        picker.clear();
        setErrors({});
        setOpen(true);
    };

    const openEdit = (p: StoryPhoto) => {
        setEditing(p);
        setTitle(p.title);
        setPlace(p.place_label ?? '');
        setCollegeId(p.college_id ? String(p.college_id) : '');
        setOrder(String(p.display_order));
        setActive(p.is_active);
        picker.clear();
        setErrors({});
        setOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        const fd = new FormData();
        fd.append('title', title);
        fd.append('place_label', place);
        fd.append('college_id', collegeId);
        fd.append('display_order', order);
        fd.append('is_active', active ? '1' : '0');
        if (picker.image) fd.append('image', picker.image);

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

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(`/admin/story-photos/${deleting.id}`, {
            preserveScroll: true,
            onFinish: () => setDeleting(null),
        });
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
            <Head title="Our Story Photos - ccIntake97 Admin" />

            <div className="w-full space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                            Our Story Photos
                        </h1>
                        <p className="mt-1 text-[13px] text-[#78829D]">
                            {ownCollege ? `${ownCollege.name}. ` : ''}
                            The slideshow on the home and About pages, played in
                            number order.
                        </p>
                    </div>
                    <Button
                        type="button"
                        onClick={openCreate}
                        disabled={ownCollegeFull}
                        title={
                            ownCollegeFull
                                ? `Delete a photo to add another (limit ${maxPerCollege}).`
                                : undefined
                        }
                        className={primaryButtonClass}
                    >
                        <Plus className="size-4" /> Add photo
                    </Button>
                </div>

                <StatCards
                    stats={[
                        {
                            icon: Images,
                            label: ownCollege ? 'Places used' : 'Total photos',
                            value: ownCollege
                                ? `${ownCollege.photos}/${maxPerCollege}`
                                : photos.length,
                            tone: 'bg-[#F1F6FF] text-[#1B84FF]',
                        },
                        {
                            icon: Eye,
                            label: 'Shown on the website',
                            value: activeCount,
                            tone: 'bg-[#EAFFF1] text-[#17C653]',
                        },
                        {
                            icon: EyeOff,
                            label: 'Hidden',
                            value: photos.length - activeCount,
                            tone: 'bg-[#F9F9F9] text-[#78829D]',
                        },
                    ]}
                />

                <div className="space-y-3 rounded-xl border border-[#F1F1F4] bg-white p-4 shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute top-3 left-3 size-4 text-[#99A1B7]" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by caption or label..."
                                aria-label="Search photos"
                                className={`${fieldClass} pl-9`}
                            />
                        </div>
                        <StatusTabs value={status} onChange={setStatus} />
                    </div>
                    {!ownCollegeId && (
                        <CollegeChips
                            colleges={colleges}
                            selected={selectedCollege}
                            max={maxPerCollege}
                            onSelect={setSelectedCollege}
                        />
                    )}
                </div>

                {visiblePhotos.length === 0 ? (
                    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#DBDFE9] bg-white px-6 py-14 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-[#F1F6FF] text-[#1B84FF]">
                            <Images className="size-6" />
                        </span>
                        <p className="mt-3 text-[14px] font-semibold text-[#071437]">
                            {filtering
                                ? 'No photos match this filter'
                                : 'No story photos yet'}
                        </p>
                        <p className="mt-1 text-[12.5px] text-[#78829D]">
                            {filtering
                                ? 'Try another college or clear the search.'
                                : 'Add the first photo to start the slideshow.'}
                        </p>
                        {!ownCollegeFull && (
                            <Button
                                type="button"
                                onClick={openCreate}
                                className="mt-4 h-9 cursor-pointer gap-2 rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90"
                            >
                                <Plus className="size-4" /> Add photo
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                        {visiblePhotos.map((p) => (
                            <PhotoCard
                                key={p.id}
                                title={p.title}
                                imageUrl={p.image_url}
                                order={p.display_order}
                                badge={p.place_label || 'Association'}
                                shown={p.is_active}
                                missing={p.file_missing}
                                onEdit={() => openEdit(p)}
                                onToggle={() => toggle(p)}
                                onDelete={() => setDeleting(p)}
                            />
                        ))}
                    </div>
                )}
            </div>

            <DeletePhotoDialog
                title={deleting?.title ?? null}
                onCancel={() => setDeleting(null)}
                onConfirm={confirmDelete}
            />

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
                            {!ownCollegeId && (
                                <div>
                                    <label className={labelClass}>
                                        College
                                    </label>
                                    <Select
                                        value={collegeId || NONE}
                                        onValueChange={(v) =>
                                            setCollegeId(v === NONE ? '' : v)
                                        }
                                    >
                                        <SelectTrigger className={fieldClass}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent
                                            className={selectMenuClass}
                                        >
                                            <SelectItem
                                                value={NONE}
                                                className={selectItemClass}
                                            >
                                                Association-wide (no college)
                                            </SelectItem>
                                            {colleges.map((c) => (
                                                <SelectItem
                                                    key={c.id}
                                                    value={String(c.id)}
                                                    disabled={
                                                        c.photos >=
                                                            maxPerCollege &&
                                                        editing?.college_id !==
                                                            c.id
                                                    }
                                                    className={selectItemClass}
                                                >
                                                    {c.display_order}.{' '}
                                                    {c.short_name} ({c.photos}/
                                                    {maxPerCollege})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {errors.college_id && (
                                <p className="text-[11.5px] text-rose-600">
                                    {errors.college_id}
                                </p>
                            )}
                            <div
                                className={`grid gap-4 ${!collegeId && !ownCollegeId ? 'grid-cols-2' : 'grid-cols-1'}`}
                            >
                                {!collegeId && !ownCollegeId && (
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
                                            placeholder="e.g. Reunion"
                                            maxLength={60}
                                        />
                                    </div>
                                )}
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
                                <PhotoDropzone
                                    picker={picker}
                                    currentUrl={editing?.image_url}
                                />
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
                                disabled={saving || picker.preparing}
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
