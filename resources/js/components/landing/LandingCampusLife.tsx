import {
    LANDING_BLEED,
    LANDING_CONTAINER,
    LANDING_SCROLL_TRACK,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/landing/primitives';
import { CAMPUS_LIFE } from '@/components/landing/constants';
import type { CmsGalleryItem } from '@/components/landing/types';

export function LandingCampusLife({
    className = '',
    galleryItems,
}: {
    className?: string;
    galleryItems?: CmsGalleryItem[];
}) {
    const photos =
        galleryItems && galleryItems.length > 0 ? galleryItems : CAMPUS_LIFE;
    return (
        <section
            className={`${LANDING_SECTION} border-y border-brand-navy/[0.06] bg-[#F8FAFC] ${className}`.trim()}
        >
            <div className={LANDING_CONTAINER}>
                <SectionHeading
                    eyebrow="On the grounds"
                    title={
                        <>
                            Life on{' '}
                            <em className="font-normal text-[#8B0505]">
                                campus.
                            </em>
                        </>
                    }
                    intro="Parade grounds, classrooms, and inter-house championships across the constituent cadet colleges."
                    action={
                        <Link
                            href="/gallery"
                            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#8B0505]"
                        >
                            View full gallery
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    }
                />
            </div>
            {/* Phones and tablets: swipeable strip with landscape cards. */}
            <div
                className={`${LANDING_SCROLL_TRACK} gap-4 pb-2 lg:hidden ${LANDING_SECTION_BODY} ${LANDING_BLEED}`}
            >
                {photos.map((ph) => (
                    <figure
                        key={ph.src}
                        className="group relative w-[82vw] shrink-0 snap-start overflow-hidden rounded-2xl bg-brand-navy shadow-[0_20px_50px_-24px_rgba(11,18,32,0.35)] ring-1 ring-brand-navy/10 sm:w-[420px]"
                    >
                        <img
                            src={ph.src}
                            alt={ph.title}
                            loading="lazy"
                            className="aspect-[4/3] h-full w-full object-cover"
                        />
                        <Caption place={ph.place} title={ph.title} />
                    </figure>
                ))}
            </div>

            {/* Desktop: everything visible at once, one large photo and four supporting ones. */}
            <div
                className={`hidden gap-4 lg:grid lg:h-[640px] lg:grid-cols-4 lg:grid-rows-2 ${LANDING_SECTION_BODY} ${LANDING_CONTAINER}`}
            >
                {photos.slice(0, 5).map((ph, i) => (
                    <figure
                        key={ph.src}
                        className={`group relative overflow-hidden rounded-2xl bg-brand-navy shadow-[0_20px_50px_-24px_rgba(11,18,32,0.35)] ring-1 ring-brand-navy/10 transition-all duration-300 hover:ring-[#5E0A0A]/50 ${
                            i === 0 ? 'col-span-2 row-span-2' : ''
                        }`}
                    >
                        <img
                            src={ph.src}
                            alt={ph.title}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
                        />
                        <Caption
                            place={ph.place}
                            title={ph.title}
                            large={i === 0}
                        />
                    </figure>
                ))}
            </div>
        </section>
    );
}

function Caption({
    place,
    title,
    large = false,
}: {
    place?: string;
    title: string;
    large?: boolean;
}) {
    return (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent px-5 pt-16 pb-4 text-white">
            <span className="block text-xs font-medium tracking-[0.2em] text-[#FFC27D] uppercase">
                {place}
            </span>
            <span
                className={`mt-1 block font-serif font-medium ${
                    large ? 'text-3xl' : 'text-xl'
                }`}
            >
                {title}
            </span>
        </figcaption>
    );
}
