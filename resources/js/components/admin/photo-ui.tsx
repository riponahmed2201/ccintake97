/** Building blocks shared by the admin photo pages (Campus Gallery and Our Story Photos). */
import { useEffect, useState } from 'react';
import { Edit2, Trash2, Upload, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { compressImage } from '@/lib/compress-image';
import { checkImageSize } from '@/lib/utils';

export interface PhotoCollege {
    id: number;
    name: string;
    short_name: string;
    display_order: number;
    photos: number;
}

export const fieldClass =
    'h-10 w-full rounded-md border !border-[#DBDFE9] !bg-[#FCFCFC] px-3 text-[13px] font-normal !text-[#071437] !shadow-none outline-none transition-all duration-200 placeholder:!text-[#99A1B7] hover:!border-[#C4CADA] focus:!border-[#1B84FF] focus:!bg-white focus:!ring-[3px] focus:!ring-[#1B84FF]/10 dark:!bg-[#FCFCFC] dark:!text-[#071437]';

export const labelClass =
    'mb-1.5 block text-[12.5px] font-semibold text-[#071437]';

export const selectMenuClass =
    'z-[60] rounded-xl !border-[#F1F1F4] !bg-white p-1 !text-[#071437] shadow-[0_12px_32px_-8px_rgba(7,20,55,0.16)]';

export const selectItemClass =
    'cursor-pointer rounded-lg py-2 pr-8 pl-2.5 text-[13px] text-[#071437] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF]';

export const primaryButtonClass =
    'h-10 cursor-pointer gap-2 rounded-lg bg-[#1B84FF] px-4 text-[13px] font-semibold text-white hover:bg-[#1B84FF]/90';

const cancelButtonClass =
    'h-9 cursor-pointer rounded-lg !border-[#DBDFE9] !bg-white px-4 text-[13px] font-semibold !text-[#4B5675]';

export function StatCards({
    stats,
}: {
    stats: {
        icon: LucideIcon;
        label: string;
        value: string | number;
        tone: string;
    }[];
}) {
    return (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map(({ icon: Icon, label, value, tone }) => (
                <div
                    key={label}
                    className="flex items-center gap-3 rounded-xl border border-[#F1F1F4] bg-white px-3 py-3 shadow-[0_3px_4px_0_rgba(0,0,0,0.03)] sm:px-4 sm:py-3.5"
                >
                    <span
                        className={`hidden size-10 shrink-0 items-center justify-center rounded-lg sm:flex ${tone}`}
                    >
                        <Icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                        <div className="text-[20px] leading-6 font-bold text-[#071437] tabular-nums">
                            {value}
                        </div>
                        <div className="text-[12px] leading-4 text-[#78829D]">
                            {label}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export const STATUS_OPTIONS = [
    { key: 'all', label: 'All' },
    { key: 'shown', label: 'Shown' },
    { key: 'hidden', label: 'Hidden' },
] as const;

export function StatusTabs({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div
            role="group"
            aria-label="Filter by visibility"
            className="flex shrink-0 rounded-lg bg-[#F4F5F9] p-1"
        >
            {STATUS_OPTIONS.map((option) => (
                <button
                    key={option.key}
                    type="button"
                    aria-pressed={value === option.key}
                    onClick={() => onChange(option.key)}
                    className={`flex-1 cursor-pointer rounded-md px-4 py-1.5 text-[12.5px] font-semibold transition-colors ${value === option.key ? 'bg-white text-[#071437] shadow-sm' : 'text-[#78829D] hover:text-[#071437]'}`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

/** One chip per college with how many of its places are used. An empty id means every college. */
export function CollegeChips({
    colleges,
    selected,
    max,
    onSelect,
}: {
    colleges: PhotoCollege[];
    selected: string;
    max: number;
    onSelect: (collegeId: string) => void;
}) {
    const chips = [
        { id: '', name: 'All colleges', label: 'All colleges', count: null },
        ...colleges.map((c) => ({
            id: String(c.id),
            name: c.name,
            label: c.short_name,
            count: c.photos,
        })),
    ];

    return (
        <div
            role="group"
            aria-label="Filter by college"
            className="flex flex-wrap gap-2"
        >
            {chips.map((c) => {
                const on = selected === c.id;
                return (
                    <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        aria-pressed={on}
                        onClick={() => onSelect(c.id)}
                        className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${on ? 'border-[#1B84FF] bg-[#1B84FF] text-white' : 'border-[#DBDFE9] bg-white text-[#4B5675] hover:border-[#1B84FF] hover:text-[#1B84FF]'}`}
                    >
                        {c.label}
                        {c.count !== null && (
                            <span
                                className={`rounded-full px-1.5 text-[11px] tabular-nums ${on ? 'bg-white/20' : c.count >= max ? 'bg-[#FFEEF3] text-[#F8285A]' : 'bg-[#F4F5F9] text-[#78829D]'}`}
                            >
                                {c.count}/{max}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export function PhotoCard({
    title,
    imageUrl,
    order,
    badge,
    meta,
    shown,
    missing = false,
    onEdit,
    onToggle,
    onDelete,
}: {
    title: string;
    imageUrl: string;
    order: number;
    badge: string;
    meta?: string;
    shown: boolean;
    missing?: boolean;
    onEdit: () => void;
    onToggle: () => void;
    onDelete: () => void;
}) {
    return (
        <article className="group overflow-hidden rounded-xl border border-[#F1F1F4] bg-white shadow-[0_3px_4px_0_rgba(0,0,0,0.03)] transition-shadow hover:shadow-[0_10px_28px_-12px_rgba(7,20,55,0.22)]">
            <button
                type="button"
                onClick={onEdit}
                aria-label={`Edit ${title}`}
                className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F1F1F4]"
            >
                {missing ? (
                    <span className="flex size-full items-center justify-center px-4 text-center text-[12px] font-semibold text-rose-600">
                        Picture file is missing. Replace it.
                    </span>
                ) : (
                    <img
                        src={imageUrl}
                        alt=""
                        loading="lazy"
                        className={`size-full object-cover transition duration-500 group-hover:scale-105 ${shown ? '' : 'opacity-50 grayscale'}`}
                    />
                )}
                <span className="absolute top-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums backdrop-blur-sm">
                    #{order}
                </span>
                <span className="absolute top-2 right-2 max-w-[60%] truncate rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#071437] backdrop-blur-sm">
                    {badge}
                </span>
            </button>
            <div className="p-3">
                <h3
                    title={title}
                    className="truncate text-[13.5px] font-semibold text-[#071437]"
                >
                    {title}
                </h3>
                {meta && (
                    <p className="mt-0.5 truncate text-[12px] text-[#78829D]">
                        {meta}
                    </p>
                )}
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F1F1F4] pt-2.5">
                    <button
                        type="button"
                        role="switch"
                        aria-checked={shown}
                        aria-label={`Show ${title} on the website`}
                        onClick={onToggle}
                        className="flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-[#4B5675]"
                    >
                        <span
                            className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${shown ? 'bg-[#17C653]' : 'bg-[#DBDFE9]'}`}
                        >
                            <span
                                className={`size-4 rounded-full bg-white shadow-sm transition-transform ${shown ? 'translate-x-4' : ''}`}
                            />
                        </span>
                        {shown ? 'Shown' : 'Hidden'}
                    </button>
                    <div className="flex gap-1">
                        <button
                            type="button"
                            onClick={onEdit}
                            aria-label={`Edit ${title}`}
                            title="Edit"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#78829D] transition-colors hover:bg-[#F1F6FF] hover:text-[#1B84FF]"
                        >
                            <Edit2 className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={onDelete}
                            aria-label={`Delete ${title}`}
                            title="Delete"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#78829D] transition-colors hover:bg-[#FFEEF3] hover:text-[#F8285A]"
                        >
                            <Trash2 className="size-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}

export function DeletePhotoDialog({
    title,
    onCancel,
    onConfirm,
}: {
    title: string | null;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={title !== null} onOpenChange={(o) => !o && onCancel()}>
            <DialogContent className="gap-0 overflow-hidden rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437] sm:max-w-sm">
                <DialogHeader className="px-6 pt-6 pb-4">
                    <DialogTitle className="text-[16px] font-bold text-[#071437]">
                        Delete this photo?
                    </DialogTitle>
                    <p className="text-[13px] text-[#78829D]">
                        &ldquo;{title}&rdquo; will be removed for good. To keep
                        it but take it off the website, switch it to Hidden.
                    </p>
                </DialogHeader>
                <DialogFooter className="gap-2 border-t border-[#F1F1F4] bg-[#FCFCFC] px-6 py-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        className={cancelButtonClass}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={onConfirm}
                        className="h-9 cursor-pointer rounded-lg bg-[#F8285A] px-4 text-[13px] font-semibold text-white hover:bg-[#F8285A]/90"
                    >
                        Delete photo
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/** The picked picture, shrunk for upload, with a preview address for it. */
export function useImagePicker() {
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [preparing, setPreparing] = useState(false);

    useEffect(() => {
        if (!image) {
            setPreview(null);
            return;
        }
        const url = URL.createObjectURL(image);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    const pick = async (file: File | undefined) => {
        if (!file?.type.startsWith('image/')) return;
        setPreparing(true);
        // Phone photos are often larger than the server accepts.
        setImage(checkImageSize(await compressImage(file)));
        setPreparing(false);
    };

    return { image, preview, preparing, pick, clear: () => setImage(null) };
}

export function PhotoDropzone({
    picker,
    currentUrl,
    optional = false,
}: {
    picker: ReturnType<typeof useImagePicker>;
    /** The picture already saved, when editing. A new photo is required without it. */
    currentUrl?: string;
    optional?: boolean;
}) {
    const [dragging, setDragging] = useState(false);
    const shownUrl = picker.preview ?? currentUrl;

    return (
        <label
            onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void picker.pick(e.dataTransfer.files[0]);
            }}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed p-3 text-[12.5px] font-medium text-[#4B5675] transition-colors hover:border-[#1B84FF] ${dragging ? 'border-[#1B84FF] bg-[#F1F6FF]' : 'border-[#DBDFE9] bg-[#FCFCFC]'}`}
        >
            {shownUrl ? (
                <img
                    src={shownUrl}
                    alt=""
                    className="max-h-44 w-full rounded-lg object-contain"
                />
            ) : (
                <span className="mt-3 flex size-10 items-center justify-center rounded-full bg-[#F1F6FF] text-[#1B84FF]">
                    <Upload className="size-5" />
                </span>
            )}
            <span className="max-w-full truncate">
                {picker.preparing
                    ? 'Preparing picture...'
                    : (picker.image?.name ?? 'Click or drop a picture here')}
            </span>
            <span className="text-[11.5px] font-normal text-[#99A1B7]">
                JPG, PNG or WebP, up to 5 MB
            </span>
            <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => picker.pick(e.target.files?.[0])}
                required={!optional && !currentUrl && !picker.image}
            />
        </label>
    );
}
