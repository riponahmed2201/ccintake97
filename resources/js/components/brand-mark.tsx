import type { ImgHTMLAttributes } from 'react';
import { assetUrl, cn } from '@/lib/utils';

/**
 * The "97 Intake" logo. `tone="light"` swaps the black INTAKE lettering for white so the mark
 * stays readable on dark or photographic backgrounds.
 */
export default function BrandMark({
    title = 'ccIntake97',
    tone = 'dark',
    className,
    ...props
}: ImgHTMLAttributes<HTMLImageElement> & {
    title?: string;
    tone?: 'dark' | 'light';
}) {
    return (
        <img
            src={assetUrl(
                tone === 'light'
                    ? '/images/logos/97-intake/97-intake-logo-light.webp'
                    : '/images/logos/97-intake/97-intake-logo.webp',
            )}
            alt={title}
            className={cn('object-contain', className)}
            {...props}
        />
    );
}
