import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { StoryPhotoItem } from '@/components/landing/types';
import { cn } from '@/lib/utils';

const AUTOPLAY_MS = 5500;
const ALL = '__all__';

export type StoryCollege = { code: string; name: string; src: string };

/**
 * Slideshow for the "Our story" photographs, fixed in size however many photos there are.
 * Photos are never cropped, a college chip filters them, and the arrows, thumbnails, swipe and
 * keyboard all work. Autoplay pauses on hover or focus and never runs for people who prefer
 * reduced motion.
 *
 * Every college gets a chip. A college without cadet photos shows its own main picture instead
 * of an empty slideshow.
 */
export function StoryCarousel({
    photos,
    colleges,
}: {
    photos: StoryPhotoItem[];
    colleges: StoryCollege[];
}) {
    const [filter, setFilter] = useState(ALL);
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [reduced, setReduced] = useState(true);
    const touchStart = useRef<number | null>(null);
    const strip = useRef<HTMLDivElement>(null);

    // One chip per college, in the order set in Admin → Cadet Colleges, then any other label
    // (for example "Reunion") that photos use.
    const labels = useMemo(() => {
        const codes = colleges.map((c) => c.code);
        const extra = [
            ...new Set(
                photos
                    .map((p) => p.place)
                    .filter((l) => l && !codes.includes(l)),
            ),
        ];
        return [...codes, ...extra];
    }, [photos, colleges]);

    const list = useMemo<StoryPhotoItem[]>(() => {
        if (filter === ALL) return photos;
        const own = photos.filter((p) => p.place === filter);
        if (own.length > 0) return own;
        const college = colleges.find((c) => c.code === filter);
        // No cadet photos for this college yet: show the college's own picture.
        return college
            ? [
                  {
                      id: -1,
                      title: `${college.name} Cadet College`,
                      place: college.code,
                      src: college.src,
                      width: null,
                      height: null,
                  },
              ]
            : [];
    }, [photos, colleges, filter]);

    const count = list.length;
    const current = count > 0 ? list[index % count] : null;
    const position = count > 0 ? index % count : 0;

    const go = (to: number) =>
        setIndex(count > 0 ? (to + count * 1000) % count : 0);
    const next = () => go(position + 1);
    const prev = () => go(position - 1);
    const choose = (label: string) => {
        setFilter(label);
        setIndex(0);
    };

    useEffect(() => {
        setReduced(
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        );
        const onVisibility = () => setHidden(document.hidden);
        document.addEventListener('visibilitychange', onVisibility);
        return () =>
            document.removeEventListener('visibilitychange', onVisibility);
    }, []);

    useEffect(() => {
        if (paused || hidden || reduced || count < 2) return;
        const t = window.setTimeout(
            () => setIndex((i) => (i + 1) % count),
            AUTOPLAY_MS,
        );
        return () => window.clearTimeout(t);
    }, [paused, hidden, reduced, count, index]);

    // Load the next photo ahead of time so slides change without a blank frame.
    useEffect(() => {
        if (count > 1) {
            new Image().src = list[(position + 1) % count].src;
        }
    }, [list, position, count]);

    // Keep the active thumbnail in view without scrolling the page itself.
    useEffect(() => {
        const box = strip.current;
        const active = box?.children[position] as HTMLElement | undefined;
        if (!box || !active) return;
        box.scrollTo({
            left:
                active.offsetLeft - (box.clientWidth - active.clientWidth) / 2,
            behavior: reduced ? 'auto' : 'smooth',
        });
    }, [position, filter, reduced]);

    if (!current) return null;

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Cadet photographs"
            tabIndex={0}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(e) => {
                if (e.key === 'ArrowRight') next();
                if (e.key === 'ArrowLeft') prev();
            }}
            className="space-y-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#8B0505]/40"
        >
            {labels.length > 1 && (
                <div
                    className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
                    role="group"
                    aria-label="Filter by college"
                >
                    {[ALL, ...labels].map((label) => (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={filter === label}
                            onClick={() => choose(label)}
                            className={cn(
                                'shrink-0 cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wide transition-colors',
                                filter === label
                                    ? 'border-[#8B0505] bg-[#8B0505] text-white'
                                    : 'border-[#091324]/15 bg-white text-[#091324]/75 hover:border-[#8B0505]/50 hover:text-[#8B0505]',
                            )}
                        >
                            {label === ALL ? 'All' : label}
                        </button>
                    ))}
                </div>
            )}

            <div
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-navy ring-1 ring-brand-navy/10"
                onTouchStart={(e) => {
                    touchStart.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                    if (touchStart.current === null) return;
                    const dx = e.changedTouches[0].clientX - touchStart.current;
                    touchStart.current = null;
                    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
                }}
            >
                {/* A blurred copy fills the frame behind photos that are not 4:3. */}
                <img
                    src={current.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
                />
                <img
                    key={current.id}
                    src={current.src}
                    alt={
                        current.place
                            ? `${current.title}, ${current.place}`
                            : current.title
                    }
                    width={current.width ?? undefined}
                    height={current.height ?? undefined}
                    className="relative h-full w-full animate-in object-contain duration-700 fade-in motion-reduce:animate-none"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-16 pb-3 sm:px-5">
                    <div className="flex items-end justify-between gap-3">
                        <div aria-live={paused || reduced ? 'polite' : 'off'}>
                            {current.place && (
                                <span className="block text-[11px] font-semibold tracking-[0.2em] text-[#FFC27D] uppercase">
                                    {current.place}
                                </span>
                            )}
                            <span className="block font-serif text-lg leading-tight text-white">
                                {current.title}
                            </span>
                        </div>
                        {count > 1 && (
                            <span className="shrink-0 rounded-full bg-black/45 px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums">
                                {position + 1} / {count}
                            </span>
                        )}
                    </div>
                </div>

                {count > 1 && (
                    <>
                        <button
                            type="button"
                            aria-label="Previous photo"
                            onClick={prev}
                            className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white opacity-100 backdrop-blur-sm transition hover:bg-black/70 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            aria-label="Next photo"
                            onClick={next}
                            className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white opacity-100 backdrop-blur-sm transition hover:bg-black/70 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </>
                )}
            </div>

            {count <= 1 && (
                // Keeps the frame the same height when a college has just one picture.
                <div className="h-[3.75rem]" aria-hidden="true" />
            )}
            {count > 1 && (
                <div
                    ref={strip}
                    className="flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden"
                >
                    {list.map((p, i) => (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => go(i)}
                            aria-label={`Show photo ${i + 1}: ${p.title}`}
                            aria-current={i === position}
                            className={cn(
                                'relative h-14 w-[4.5rem] shrink-0 cursor-pointer overflow-hidden rounded-lg ring-2 transition',
                                i === position
                                    ? 'ring-[#8B0505]'
                                    : 'opacity-70 ring-transparent hover:opacity-100',
                            )}
                        >
                            <img
                                src={p.src}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
