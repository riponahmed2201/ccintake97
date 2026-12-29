import { useEffect, useMemo, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { CAMPUS_LIFE } from '@/components/landing/constants';
import { LandingFooter } from '@/components/landing/LandingFooter';
import {
    LANDING_CONTAINER,
    LANDING_SECTION,
} from '@/components/landing/layout';
import { MarketingPageHero } from '@/components/marketing/marketing-page-hero';
import PublicSiteHeader from '@/components/public-site-header';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';
import { assetUrl } from '@/lib/utils';

interface GalleryItem {
    id: number;
    title: string;
    place_label: string | null;
    college?: string | null;
    category: 'campus_life' | 'reunion' | 'events';
    image_url: string;
}

const PAGE_SIZE = 12;

const DESCRIPTION =
    'Moments from parade grounds, inter-house championships, and batch gatherings across ten cadet colleges.';

export default function PublicGallery({
    items = [],
    colleges = [],
}: {
    items?: GalleryItem[];
    colleges?: { short_name: string; name: string }[];
}) {
    const base =
        (import.meta.env.VITE_APP_URL as string | undefined)?.replace(
            /\/$/,
            '',
        ) ?? '';
    const url = `${base}/gallery`;
    const [category, setCategory] = useState<
        'all' | 'campus_life' | 'reunion' | 'events'
    >('all');
    const [college, setCollege] = useState('');
    const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);
    const touchStartX = useRef<number | null>(null);

    const galleryItems: GalleryItem[] = useMemo(() => {
        if (items.length > 0) return items;
        // Fallback shown until photos are uploaded from the admin panel. The reunion parade is RCC's own 2025 reunion.
        return [
            ...CAMPUS_LIFE.map((c) => ({
                title: c.title,
                place_label: c.place,
                category: 'campus_life' as const,
                image_url: c.src,
            })),
            {
                title: 'BEXCA Reunion ’23',
                place_label: 'Barishal',
                category: 'reunion' as const,
                image_url: assetUrl('/images/gallery/bcc-bexca-reunion-23.jpg'),
            },
            {
                title: 'Batchmates at the reunion',
                place_label: 'Barishal',
                category: 'reunion' as const,
                image_url: assetUrl('/images/gallery/bcc-reunion-group.jpg'),
            },
            {
                title: 'Reunion evening',
                place_label: 'Barishal',
                category: 'reunion' as const,
                image_url: assetUrl('/images/gallery/bcc-reunion-blazers.jpg'),
            },
            {
                title: 'Back on the parade ground',
                place_label: 'Barishal',
                category: 'reunion' as const,
                image_url: assetUrl('/images/gallery/bcc-reunion-field.jpg'),
            },
            {
                title: '45th Raising Day celebration',
                place_label: 'Barishal',
                category: 'events' as const,
                image_url: assetUrl('/images/gallery/bcc-raising-day-45.jpg'),
            },
            {
                title: 'Raising Day with families',
                place_label: 'Barishal',
                category: 'events' as const,
                image_url: assetUrl(
                    '/images/gallery/bcc-raising-day-families.jpg',
                ),
            },
            {
                title: 'Reunion parade, 2025',
                place_label: 'RCC',
                category: 'reunion' as const,
                image_url: assetUrl('/images/campus/reunion-parade-rcc.jpg'),
            },
        ].map((g, idx) => ({ ...g, id: idx + 1 }));
    }, [items]);

    const TABS = [
        { key: 'all', label: 'All Photos' },
        { key: 'campus_life', label: 'Campus Life' },
        { key: 'reunion', label: 'Reunions' },
        { key: 'events', label: 'Events' },
    ] as const;
    // Only offer categories that actually have photos, so no tab ever leads to an empty page.
    const visibleTabs = TABS.filter(
        (t) =>
            t.key === 'all' || galleryItems.some((g) => g.category === t.key),
    );
    const showTabs = visibleTabs.length > 2;

    const filtered = useMemo(
        () =>
            galleryItems.filter(
                (g) =>
                    (category === 'all' || g.category === category) &&
                    (!college || g.college === college),
            ),
        [galleryItems, category, college],
    );

    // How many are on screen; a different filter starts again from the first batch.
    const filterKey = `${category}|${college}`;
    const [loaded, setLoaded] = useState({ key: filterKey, count: PAGE_SIZE });
    const limit = loaded.key === filterKey ? loaded.count : PAGE_SIZE;
    const visible = filtered.slice(0, limit);

    // With 2 mod 3 photos a featured first image (2 columns wide) completes every row of the 3-column grid.
    // Not while batches are still loading, or the first row would jump around.
    const featureFirst =
        filtered.length >= 5 &&
        filtered.length <= PAGE_SIZE &&
        filtered.length % 3 === 2;

    const activeIndex = activePhoto
        ? filtered.findIndex((g) => g.id === activePhoto.id)
        : -1;
    const stepPhoto = (dir: 1 | -1) => {
        if (filtered.length < 2 || activeIndex === -1) return;
        setActivePhoto(
            filtered[(activeIndex + dir + filtered.length) % filtered.length],
        );
    };

    useEffect(() => {
        if (!activePhoto) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') stepPhoto(1);
            if (e.key === 'ArrowLeft') stepPhoto(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [activePhoto, activeIndex, filtered]);

    const collegeFilter = colleges.length > 0 && (
        <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by college"
        >
            {[{ short_name: '', name: 'All colleges' }, ...colleges].map(
                (c) => (
                    <button
                        key={c.short_name}
                        type="button"
                        title={c.name}
                        aria-pressed={college === c.short_name}
                        onClick={() => setCollege(c.short_name)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all ${
                            college === c.short_name
                                ? 'bg-[#091324] text-white shadow-sm'
                                : 'border border-[#091324]/12 bg-white text-[#091324]/75 hover:border-[#5E0A0A]/60 hover:text-[#091324]'
                        }`}
                    >
                        {c.short_name || c.name}
                    </button>
                ),
            )}
        </div>
    );

    return (
        <SignupDialogProvider>
            <Head title="Gallery">
                <meta
                    head-key="description"
                    name="description"
                    content={DESCRIPTION}
                />
                <meta head-key="og:type" property="og:type" content="website" />
                <meta
                    head-key="og:title"
                    property="og:title"
                    content="Gallery - ccIntake97"
                />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={DESCRIPTION}
                />
                <meta head-key="og:url" property="og:url" content={url} />
                <meta
                    head-key="og:image"
                    property="og:image"
                    content={assetUrl('/images/campus/hero-rcc-sunset.jpg')}
                />
                <meta
                    head-key="twitter:card"
                    name="twitter:card"
                    content="summary_large_image"
                />
                <link head-key="canonical" rel="canonical" href={url} />
                <script
                    head-key="ld-gallery"
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'ImageGallery',
                            name: 'Campus & Reunion Gallery',
                            description: DESCRIPTION,
                            url,
                            image: galleryItems.slice(0, 20).map((g) => ({
                                '@type': 'ImageObject',
                                name: g.title,
                                contentUrl: g.image_url,
                            })),
                        }).replace(/</g, '\\u003c'),
                    }}
                />
            </Head>
            <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#091324] antialiased selection:bg-[#5E0A0A] selection:text-white">
                <PublicSiteHeader active="Gallery" />

                <MarketingPageHero
                    eyebrow="Archive & Memories"
                    title="Campus & Reunion Gallery"
                    intro={DESCRIPTION}
                    image={assetUrl('/images/campus/hero-mcc.jpg')}
                    breadcrumb="Gallery"
                    imageStrength={55}
                />

                <section className={`${LANDING_SECTION} bg-[#F8FAFC]`}>
                    <div className={LANDING_CONTAINER}>
                        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                            {showTabs ? (
                                <div
                                    className="flex flex-wrap items-center gap-2"
                                    role="tablist"
                                    aria-label="Photo categories"
                                >
                                    {visibleTabs.map((t) => (
                                        <button
                                            key={t.key}
                                            type="button"
                                            role="tab"
                                            aria-selected={category === t.key}
                                            onClick={() => setCategory(t.key)}
                                            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                                                category === t.key
                                                    ? 'bg-gradient-to-r from-[#A30B0B] via-[#5E0A0A] to-[#8B0505] text-white shadow-sm'
                                                    : 'border border-[#091324]/12 bg-white text-[#091324]/75 hover:border-[#5E0A0A]/60 hover:text-[#091324]'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                collegeFilter || <span />
                            )}
                            <span className="text-sm font-medium text-[#4A4F5C]">
                                {filtered.length}{' '}
                                {filtered.length === 1 ? 'photo' : 'photos'}
                            </span>
                        </div>

                        {showTabs && collegeFilter && (
                            <div className="mb-8">{collegeFilter}</div>
                        )}

                        {filtered.length === 0 ? (
                            <div className="rounded-2xl border border-[#091324]/10 bg-white p-14 text-center text-sm text-[#4A4F5C]">
                                No photos match this filter yet.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {visible.map((item, i) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActivePhoto(item)}
                                        className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-[#091324] text-left shadow-[0_18px_45px_-22px_rgba(9,19,36,0.3)] ring-1 ring-[#091324]/10 transition-all duration-300 hover:-translate-y-1 hover:ring-[#5E0A0A]/60 ${featureFirst && i === 0 ? 'lg:col-span-2' : ''}`}
                                    >
                                        <img
                                            src={item.image_url}
                                            alt={item.title}
                                            loading="lazy"
                                            className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${featureFirst && i === 0 ? 'aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full' : 'aspect-[4/3]'}`}
                                        />
                                        <span className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#5E0A0A]/85 text-white opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                                            <Maximize2 className="h-4 w-4" />
                                        </span>
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pt-16 pb-4 text-white">
                                            {item.place_label && (
                                                <span className="block text-xs font-semibold tracking-[0.2em] text-[#FFC27D] uppercase">
                                                    {item.place_label}
                                                </span>
                                            )}
                                            <span className="mt-0.5 block font-serif text-xl font-medium">
                                                {item.title}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {filtered.length > visible.length && (
                            <div className="mt-8 flex flex-col items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setLoaded({
                                            key: filterKey,
                                            count: limit + PAGE_SIZE,
                                        })
                                    }
                                    className="cursor-pointer rounded-full border border-[#5E0A0A]/30 bg-white px-7 py-2.5 text-sm font-semibold text-[#5E0A0A] transition-colors hover:bg-[#5E0A0A] hover:text-white"
                                >
                                    Load more
                                </button>
                                <span className="text-[12.5px] text-[#78829D]">
                                    Showing {visible.length} of{' '}
                                    {filtered.length}
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                <LandingFooter />
            </div>

            <Dialog
                open={!!activePhoto}
                onOpenChange={(open) => !open && setActivePhoto(null)}
            >
                <DialogContent className="max-w-3xl overflow-hidden rounded-2xl border-[#F1F1F4] !bg-white p-0 !text-[#071437]">
                    <DialogTitle className="sr-only">
                        {activePhoto?.title}
                    </DialogTitle>
                    {activePhoto && (
                        <div>
                            <div
                                className="relative bg-[#091324]"
                                onTouchStart={(e) => {
                                    touchStartX.current = e.touches[0].clientX;
                                }}
                                onTouchEnd={(e) => {
                                    if (touchStartX.current === null) return;
                                    const dx =
                                        e.changedTouches[0].clientX -
                                        touchStartX.current;
                                    touchStartX.current = null;
                                    if (Math.abs(dx) > 50)
                                        stepPhoto(dx < 0 ? 1 : -1);
                                }}
                            >
                                <img
                                    src={activePhoto.image_url}
                                    alt={activePhoto.title}
                                    className="max-h-[72vh] w-full object-contain"
                                />
                                {filtered.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Previous photo"
                                            onClick={() => stepPhoto(-1)}
                                            className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#5E0A0A]/85 text-white shadow-md backdrop-blur-sm transition-all hover:bg-[#5E0A0A]"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next photo"
                                            onClick={() => stepPhoto(1)}
                                            className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#5E0A0A]/85 text-white shadow-md backdrop-blur-sm transition-all hover:bg-[#5E0A0A]"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                    </>
                                )}
                            </div>
                            <div className="flex items-center justify-between px-6 py-4">
                                <div>
                                    <h3 className="font-serif text-xl font-semibold text-[#071437]">
                                        {activePhoto.title}
                                    </h3>
                                    {activePhoto.place_label && (
                                        <p className="text-xs font-semibold tracking-wide text-[#8B0505] uppercase">
                                            {activePhoto.place_label}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <span className="rounded-full border border-[#5E0A0A]/15 bg-[#FAF5F6] px-3 py-1 text-xs font-semibold text-[#5E0A0A] capitalize">
                                        {activePhoto.category.replace('_', ' ')}
                                    </span>
                                    {activeIndex >= 0 && (
                                        <span
                                            className="text-xs font-medium text-[#4A4F5C] tabular-nums"
                                            aria-live="polite"
                                        >
                                            {activeIndex + 1} /{' '}
                                            {filtered.length}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </SignupDialogProvider>
    );
}
