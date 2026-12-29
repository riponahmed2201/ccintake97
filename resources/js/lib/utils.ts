import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function assetUrl(path: string): string {
    if (
        !path ||
        /^(https?:)?\/\//i.test(path) ||
        path.startsWith('data:') ||
        path.startsWith('blob:')
    ) {
        return path;
    }

    let base =
        typeof document !== 'undefined'
            ? document
                  .querySelector('meta[name="asset-url"]')
                  ?.getAttribute('content') || ''
            : '';

    // Same-origin base: use a root-relative path. The server render has no document to read the
    // meta tag from and emits relative URLs, so doing the same here keeps hydration identical.
    if (base && typeof window !== 'undefined') {
        try {
            const url = new URL(base, window.location.href);
            if (url.origin === window.location.origin) {
                base = url.pathname;
            }
        } catch {
            // Keep the raw base if it isn't a valid URL.
        }
    }

    return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Returns the file when it is within the 5 MB image limit; otherwise shows a
 * warning toast and returns null so callers can discard the selection.
 */
export function checkImageSize(
    file: File | null | undefined,
    maxBytes = MAX_IMAGE_BYTES,
): File | null {
    if (!file) {
        return null;
    }

    if (file.size > maxBytes) {
        toast.warning(
            `"${file.name}" is larger than ${Math.round(maxBytes / 1024 / 1024)} MB. Please choose a smaller image.`,
        );

        return null;
    }

    return file;
}

/** wa.me needs the country code; a local Bangladeshi number (01…) gets 88 in front. */
export function whatsappUrl(number: string) {
    let digits = number.replace(/\D/g, '');

    if (digits.startsWith('00')) digits = digits.slice(2);
    else if (digits.startsWith('01')) digits = `88${digits}`;

    return `https://wa.me/${digits}`;
}

/** An upload lives under /storage; a full address or a path from "/" is used as it is. */
export function uploadUrl(path: string): string {
    return /^(https?:)?\/|^\//.test(path) ? path : `/storage/${path}`;
}
