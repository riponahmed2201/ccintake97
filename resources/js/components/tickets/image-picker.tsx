import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Paperclip, X } from 'lucide-react';
import { compressImage } from '@/lib/compress-image';

export const MAX_IMAGES = 5;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

type Props = {
    files: File[];
    onChange: (files: File[]) => void;
    onBusyChange: (busy: boolean) => void;
    /** A small "Attach images" button instead of the large tile, for a reply box. */
    compact?: boolean;
};

/** Picks up to five pictures, with thumbnails that can be removed before sending. */
export function ImagePicker({
    files,
    onChange,
    onBusyChange,
    compact = false,
}: Props) {
    const [notice, setNotice] = useState('');
    const previews = useMemo(
        () => files.map((file) => URL.createObjectURL(file)),
        [files],
    );
    useEffect(
        () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
        [previews],
    );

    const add = async (input: HTMLInputElement) => {
        const picked = Array.from(input.files ?? []);
        input.value = '';
        const images = picked.filter((file) => ACCEPTED.includes(file.type));
        const room = MAX_IMAGES - files.length;

        setNotice(
            images.length < picked.length
                ? 'Only JPG, PNG or WebP pictures can be added.'
                : images.length > room
                  ? `You can add up to ${MAX_IMAGES} images.`
                  : '',
        );
        if (images.length === 0 || room === 0) return;

        onBusyChange(true);
        const ready = await Promise.all(
            images.slice(0, room).map((file) => compressImage(file)),
        );
        onChange([...files, ...ready]);
        onBusyChange(false);
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-2.5">
                {files.map((file, index) => (
                    <div key={previews[index]} className="relative">
                        <img
                            src={previews[index]}
                            alt={file.name}
                            className={`${compact ? 'size-14' : 'size-18'} rounded-lg border border-[#DBDFE9] object-cover`}
                        />
                        <button
                            type="button"
                            onClick={() =>
                                onChange(files.filter((_, i) => i !== index))
                            }
                            aria-label={`Remove ${file.name}`}
                            className="absolute -top-2 -right-2 flex size-5 cursor-pointer items-center justify-center rounded-full bg-[#F8285A] text-white"
                        >
                            <X className="size-3" />
                        </button>
                    </div>
                ))}
                {files.length < MAX_IMAGES && (
                    <label
                        className={
                            compact
                                ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-[12.5px] font-semibold text-[#4B5675] focus-within:text-[#1B84FF] hover:bg-[#F1F6FF] hover:text-[#1B84FF]'
                                : 'flex size-18 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#C4CADA] bg-[#FCFCFC] text-[#78829D] focus-within:border-[#1B84FF] hover:border-[#1B84FF] hover:text-[#1B84FF]'
                        }
                    >
                        {compact ? (
                            <>
                                <Paperclip className="size-4" />
                                Attach images
                            </>
                        ) : (
                            <>
                                <ImagePlus className="size-5" />
                                <span className="text-[11px] font-semibold">
                                    Add
                                </span>
                            </>
                        )}
                        <input
                            type="file"
                            multiple
                            accept={ACCEPTED.join(',')}
                            onChange={(e) => add(e.currentTarget)}
                            className="sr-only"
                        />
                    </label>
                )}
            </div>
            {(notice || !compact) && (
                <p className="mt-1.5 text-[11.5px] text-[#78829D]">
                    {notice || `Up to ${MAX_IMAGES} images (JPG, PNG or WebP).`}
                </p>
            )}
        </div>
    );
}
