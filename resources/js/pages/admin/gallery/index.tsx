import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Eye, EyeOff, Images, Plus, Search, X } from 'lucide-react';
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

const CATEGORIES = {
    campus_life: 'Campus Life',
    reunion: 'Reunion',
    events: 'Events',
} as const;

type Category = keyof typeof CATEGORIES;

interface GalleryItem {
    id: number;
    title: string;
    place_label: string | null;
    category: Category;
    image_url: string;
    display_order: number;
    is_active: boolean;
    college_id: number | null;
}

interface GalleryIndexProps {
    items: {
        data: GalleryItem[];
        current_page: number;
        last_page: number;
        per_page?: number;
        from?: number;
        to?: number;
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    colleges: PhotoCollege[];
    ownCollegeId: number | null;
    maxPerCollege: number;
    nextOrder: number;
    stats: { total: number; shown: number };
    filters: {
        college?: string;
        status?: string;
        search?: string;
        category?: string;
        per_page?: string;
    };
}

const ALL = '__all__';

export default function GalleryIndex({
    items,
    colleges,
    ownCollegeId,
    maxPerCollege,
    nextOrder,
    stats,
    filters,
}: GalleryIndexProps) {
    const ownCollege = colleges.find((c) => c.id === ownCollegeId);
    const ownCollegeFull = !!ownCollege && ownCollege.photos >= maxPerCollege;
    const perPage = filters.per_page || String(items.per_page || 20);
    const filtering = !!(
        filters.search ||
        filters.category ||
        filters.college ||
        (filters.status && filters.status !== 'all')
    );

    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<GalleryItem | null>(null);
    const [deleting, setDeleting] = useState<GalleryItem | null>(null);
    const [title, setTitle] = useState('');
    const [placeLabel, setPlaceLabel] = useState('');
    const [collegeId, setCollegeId] = useState('');
    const [category, setCategory] = useState<Category>('campus_life');
    const [order, setOrder] = useState('1');
    const [active, setActive] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);
    const picker = useImagePicker();

    const applyFilter = (changes: Record<string, string>) => {
        router.get(
            '/admin/gallery',
            { ...filters, search, per_page: perPage, ...changes },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    // Search as you type, after a short pause.
    const applied = useRef(filters.search || '');
    useEffect(() => {
        if (search === applied.current) return;
        const timer = setTimeout(() => {
            applied.current = search;
            applyFilter({ search });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const openCreate = () => {
        setEditing(null);
        setTitle('');
        setPlaceLabel('');
        setCategory('campus_life');
        setOrder(String(nextOrder));
        setActive(true);
        picker.clear();
        setCollegeId(
            filters.college && filters.college !== 'none'
                ? filters.college
                : '',
        );
        setErrors([]);
        setModalOpen(true);
    };

    const openEdit = (item: GalleryItem) => {
        setEditing(item);
        setTitle(item.title);
        setPlaceLabel(item.place_label || '');
        setCategory(item.category);
        setOrder(String(item.display_order));
        setActive(item.is_active);
        picker.clear();
        setCollegeId(item.college_id ? String(item.college_id) : '');
        setErrors([]);
        setModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (saving) return;

        const fd = new FormData();
        fd.append('title', title);
        fd.append('place_label', placeLabel);
        fd.append('college_id', collegeId);
        fd.append('category', category);
        fd.append('display_order', order);
        fd.append('is_active', active ? '1' : '0');
        if (picker.image) fd.append('image', picker.image);

        const url = editing ? `/admin/gallery/${editing.id}` : '/admin/gallery';
        router.post(url, fd, {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => setModalOpen(false),
            onError: (errs) => setErrors(Object.values(errs)),
        });
    };

    const toggle = (item: GalleryItem) => {
        router.post(
            `/admin/gallery/${item.id}`,
            {
                title: item.title,
                place_label: item.place_label ?? '',
                college_id: item.college_id ?? '',
                category: item.category,
                display_order: item.display_order,
                is_active: !item.is_active,
            },
            { preserveScroll: true, preserveState: true },
        );
    };

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(`/admin/gallery/${deleting.id}`, {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setDeleting(null),
        });
    };

    return (
        <AdminLayout
            title="Campus Gallery"
            breadcrumbs={[
                { title: 'Website & CMS' },
                { title: 'Campus Gallery' },
            ]}
        >
            <Head title="Campus Gallery - ccIntake97 Admin" />

            <div className="w-full space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-[20px] font-bold tracking-tight text-[#071437]">
                            Campus Life &amp; Photo Gallery
                        </h1>
                        <p className="mt-1 text-[13px] text-[#78829D]">
                            {ownCollege ? `${ownCollege.name}. ` : ''}
                            Campus, reunion and event photos shown on the
                            website and member portal.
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
                        <Plus className="size-4" /> Upload Photo
                    </Button>
                </div>

                <StatCards
                    stats={[
                        {
                            icon: Images,
                            label: ownCollege ? 'Places used' : 'Total photos',
                            value: ownCollege
                                ? `${ownCollege.photos}/${maxPerCollege}`
                                : stats.total,
                            tone: 'bg-[#F1F6FF] text-[#1B84FF]',
                        },
                        {
                            icon: Eye,
                            label: 'Shown on the website',
                            value: stats.shown,
                            tone: 'bg-[#EAFFF1] text-[#17C653]',
                        },
                        {
                            icon: EyeOff,
                            label: 'Hidden',
                            value: stats.total - stats.shown,
                            tone: 'bg-[#F9F9F9] text-[#78829D]',
                        },
                    ]}
                />

                <div className="space-y-3 rounded-xl border border-[#F1F1F4] bg-white p-4 shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute top-3 left-3 size-4 text-[#99A1B7]" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by title or college/place..."
                                aria-label="Search photos"
                                className={`${fieldClass} px-9`}
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    aria-label="Clear search"
                                    className="absolute top-2 right-2 flex size-6 cursor-pointer items-center justify-center rounded-md text-[#99A1B7] hover:text-[#071437]"
                                >
                                    <X className="size-4" />
                                </button>
                            )}
                        </div>
                        <Select
                            value={filters.category || ALL}
                            onValueChange={(v) =>
                                applyFilter({ category: v === ALL ? '' : v })
                            }
                        >
                            <SelectTrigger
                                className={`${fieldClass} !h-10 md:w-48`}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={selectMenuClass}>
                                <SelectItem
                                    value={ALL}
                                    className={selectItemClass}
                                >
                                    All Categories
                                </SelectItem>
                                {Object.entries(CATEGORIES).map(
                                    ([value, label]) => (
                                        <SelectItem
                                            key={value}
                                            value={value}
                                            className={selectItemClass}
                                        >
                                            {label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <StatusTabs
                            value={filters.status || 'all'}
                            onChange={(status) => applyFilter({ status })}
                        />
                    </div>
                    {!ownCollegeId && (
                        <CollegeChips
                            colleges={colleges}
                            selected={filters.college || ''}
                            max={maxPerCollege}
                            onSelect={(college) => applyFilter({ college })}
                        />
                    )}
                </div>

                {items.data.length === 0 ? (
                    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#DBDFE9] bg-white px-6 py-14 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-[#F1F6FF] text-[#1B84FF]">
                            <Images className="size-6" />
                        </span>
                        <p className="mt-3 text-[14px] font-semibold text-[#071437]">
                            {filtering
                                ? 'No photos match this filter'
                                : 'No gallery photos yet'}
                        </p>
                        <p className="mt-1 text-[12.5px] text-[#78829D]">
                            {filtering
                                ? 'Try another college or clear the search.'
                                : 'Upload the first photo to start the gallery.'}
                        </p>
                        {!ownCollegeFull && (
                            <Button
                                type="button"
                                onClick={openCreate}
                                className={`mt-4 ${primaryButtonClass}`}
                            >
                                <Plus className="size-4" /> Upload Photo
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                        {items.data.map((item) => (
                            <PhotoCard
                                key={item.id}
                                title={item.title}
                                imageUrl={item.image_url}
                                order={item.display_order}
                                badge={item.place_label || 'Association'}
                                meta={CATEGORIES[item.category]}
                                shown={item.is_active}
                                onEdit={() => openEdit(item)}
                                onToggle={() => toggle(item)}
                                onDelete={() => setDeleting(item)}
                            />
                        ))}
                    </div>
                )}

                <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#F1F1F4] bg-white px-5 py-3.5 text-[12.5px] text-[#78829D] sm:flex-row">
                    <div className="flex flex-wrap items-center gap-3">
                        <span>
                            Showing{' '}
                            <strong className="font-semibold text-[#071437]">
                                {items.from || 0}
                            </strong>
                            –
                            <strong className="font-semibold text-[#071437]">
                                {items.to || 0}
                            </strong>{' '}
                            of{' '}
                            <strong className="font-semibold text-[#071437]">
                                {items.total}
                            </strong>{' '}
                            · Page {items.current_page} of {items.last_page}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[12px] text-[#78829D]">
                                Rows:
                            </span>
                            <Select
                                value={perPage}
                                onValueChange={(val) =>
                                    applyFilter({ per_page: val })
                                }
                            >
                                <SelectTrigger className="!h-8 w-[72px] cursor-pointer rounded-md !border-[#DBDFE9] !bg-[#FCFCFC] px-2.5 text-[12px] font-medium !text-[#071437] !shadow-none">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className={selectMenuClass}>
                                    {['10', '20', '50', '100'].map((s) => (
                                        <SelectItem
                                            key={s}
                                            value={s}
                                            className={selectItemClass}
                                        >
                                            {s}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {items.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveScroll
                                disabled={!link.url}
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                                className={`rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors ${
                                    link.active
                                        ? 'bg-[#1B84FF] font-semibold text-white'
                                        : link.url
                                          ? 'text-[#4B5675] hover:bg-[#F1F6FF] hover:text-[#1B84FF]'
                                          : 'pointer-events-none text-[#DBDFE9]'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <DeletePhotoDialog
                title={deleting?.title ?? null}
                onCancel={() => setDeleting(null)}
                onConfirm={confirmDelete}
            />

            <Dialog
                open={modalOpen}
                onOpenChange={(open) => !open && setModalOpen(false)}
            >
                <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] shadow-[0_20px_50px_-12px_rgba(7,20,55,0.18)] sm:max-w-lg">
                    <DialogHeader className="shrink-0 border-b border-[#F1F1F4] bg-[#FCFCFC] px-6 py-5">
                        <DialogTitle className="text-[16px] font-bold text-[#071437]">
                            {editing
                                ? 'Edit Gallery Photo'
                                : 'Upload Gallery Photo'}
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={handleSubmit}
                        className="flex min-h-0 flex-1 flex-col"
                    >
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5">
                            {errors.length > 0 && (
                                <div
                                    role="alert"
                                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700"
                                >
                                    {errors.map((message) => (
                                        <p key={message}>{message}</p>
                                    ))}
                                </div>
                            )}
                            {!ownCollegeId && (
                                <div>
                                    <label className={labelClass}>
                                        College
                                    </label>
                                    <Select
                                        value={collegeId || ALL}
                                        onValueChange={(v) =>
                                            setCollegeId(v === ALL ? '' : v)
                                        }
                                    >
                                        <SelectTrigger
                                            className={`${fieldClass} !h-10`}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent
                                            className={selectMenuClass}
                                        >
                                            <SelectItem
                                                value={ALL}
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
                            <div>
                                <label className={labelClass}>
                                    Photo Title
                                </label>
                                <Input
                                    className={fieldClass}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Inter-house athletics"
                                    required
                                />
                            </div>
                            <div
                                className={`grid gap-3 ${!collegeId && !ownCollegeId ? 'grid-cols-2' : 'grid-cols-1'}`}
                            >
                                {!collegeId && !ownCollegeId && (
                                    <div>
                                        <label className={labelClass}>
                                            Place (Optional)
                                        </label>
                                        <Input
                                            className={fieldClass}
                                            value={placeLabel}
                                            onChange={(e) =>
                                                setPlaceLabel(e.target.value)
                                            }
                                            placeholder="e.g. Dhaka"
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className={labelClass}>
                                        Display Order
                                    </label>
                                    <Input
                                        type="number"
                                        className={fieldClass}
                                        value={order}
                                        onChange={(e) =>
                                            setOrder(e.target.value)
                                        }
                                        min={0}
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Category</label>
                                <Select
                                    value={category}
                                    onValueChange={(v) =>
                                        setCategory(v as Category)
                                    }
                                >
                                    <SelectTrigger
                                        className={`${fieldClass} !h-10`}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className={selectMenuClass}>
                                        {Object.entries(CATEGORIES).map(
                                            ([value, label]) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                    className={selectItemClass}
                                                >
                                                    {label}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className={labelClass}>
                                    {editing
                                        ? 'Replace Photo (Optional)'
                                        : 'Photo File'}
                                </label>
                                <PhotoDropzone
                                    picker={picker}
                                    currentUrl={editing?.image_url}
                                />
                            </div>
                            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-[#071437]">
                                <Checkbox
                                    checked={active}
                                    onCheckedChange={(c) =>
                                        setActive(c === true)
                                    }
                                    className="size-4.5 rounded-[5px] !border-[#DBDFE9] !bg-white data-[state=checked]:!border-[#1B84FF] data-[state=checked]:!bg-[#1B84FF] data-[state=checked]:!text-white"
                                />
                                Active on public website
                            </label>
                        </div>
                        <DialogFooter className="shrink-0 gap-2 border-t border-[#F1F1F4] bg-[#FCFCFC] px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setModalOpen(false)}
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
                                      : 'Upload Photo'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
