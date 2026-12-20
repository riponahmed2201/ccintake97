import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { ArrowRight } from 'lucide-react';
import {
    LANDING_CONTAINER,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import {
    CADET_COLLEGES_DATA,
    CAMPUS_PHOTOS,
    COLLEGE_BANNERS,
} from '@/components/landing/constants';
import { PrimaryCta } from '@/components/landing/cta';
import { LandingHouses } from '@/components/landing/LandingHouses';
import {
    CollegeEmblem,
    ExploreLink,
    Reveal,
} from '@/components/landing/primitives';
import { useSignupDialog } from '@/contexts/signup-dialog-context';
import type { MergedCollege } from '@/components/landing/types';

export function LandingColleges({
    activeCollege,
    filteredColleges,
    featureRef,
    selectCollege,
    stepCollege,
    omitHeading = false,
    className = '',
}: {
    activeCollege: MergedCollege | undefined;
    filteredColleges: MergedCollege[];
    featureRef: RefObject<HTMLDivElement | null>;
    selectCollege: (code: string, scroll?: boolean) => void;
    stepCollege: (dir: 1 | -1) => void;
    omitHeading?: boolean;
    className?: string;
}) {
    const { openSignup } = useSignupDialog();

    const preloaded = useRef<HTMLImageElement[]>([]);
    const menuRef = useRef<HTMLDivElement>(null);
    const swipeStart = useRef<{ x: number; y: number } | null>(null);

    // Keep the chosen crest in the middle of the (scrollable) menu on phones. Only the menu
    // scrolls, never the page.
    useEffect(() => {
        const menu = menuRef.current;
        const chosen = menu?.querySelector<HTMLElement>(
            '[aria-pressed="true"]',
        );
        if (!menu || !chosen || menu.scrollWidth <= menu.clientWidth) return;
        menu.scrollTo({
            left:
                chosen.offsetLeft - (menu.clientWidth - chosen.clientWidth) / 2,
            behavior: 'smooth',
        });
    }, [activeCollege?.short_name]);

    // Fetch every college's wide picture once the page is idle, so choosing a college shows its
    // picture straight away instead of a dark frame while it downloads.
    useEffect(() => {
        const urls = filteredColleges
            .map(
                (c) =>
                    c.cover_url ??
                    COLLEGE_BANNERS[c.short_name] ??
                    CAMPUS_PHOTOS[c.short_name],
            )
            .filter((u): u is string => Boolean(u));
        // Download and decode each picture ahead of time, and keep a reference so the browser does
        // not drop the decoded copy before the college is chosen.
        const load = () =>
            urls.forEach((u) => {
                const img = new Image();
                img.src = u;
                preloaded.current.push(img);
                img.decode?.().catch(() => undefined);
            });
        const idle = window as Window & {
            requestIdleCallback?: (
                cb: () => void,
                opts?: { timeout: number },
            ) => number;
            cancelIdleCallback?: (id: number) => void;
        };
        if (idle.requestIdleCallback) {
            const id = idle.requestIdleCallback(load, { timeout: 2500 });
            return () => idle.cancelIdleCallback?.(id);
        }
        const t = window.setTimeout(load, 800);
        return () => window.clearTimeout(t);
    }, [filteredColleges]);
    // Main picture set in Admin → Cadet Colleges, else the built-in wide photo.
    const placeholderPhoto = activeCollege
        ? (CAMPUS_PHOTOS[activeCollege.short_name] ?? undefined)
        : undefined;
    const bannerPhoto = activeCollege
        ? (activeCollege.cover_url ??
          COLLEGE_BANNERS[activeCollege.short_name] ??
          CAMPUS_PHOTOS[activeCollege.short_name])
        : undefined;

    return (
        <section
            id={omitHeading ? undefined : 'colleges'}
            className={`${LANDING_SECTION} border-y border-[#5E0A0A]/[0.06] bg-[#FAF5F6] ${className}`.trim()}
        >
            <div className={LANDING_CONTAINER}>
                {omitHeading ? (
                    <Reveal>
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <p className="text-xs font-medium tracking-[0.26em] text-[#8B0505] uppercase">
                                    Select a Campus
                                </p>
                                <h2 className="mt-2 font-serif text-2xl font-medium text-[#091324] sm:text-3xl">
                                    Choose your{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        college.
                                    </em>
                                </h2>
                            </div>
                        </div>
                    </Reveal>
                ) : (
                    <Reveal>
                        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <p className="text-xs font-medium tracking-[0.26em] text-[#8B0505] uppercase">
                                    Different Cadet Colleges, One Intake
                                </p>
                                <h2 className="mt-4 font-serif text-5xl leading-[1.02] font-medium tracking-[-0.01em] text-[#091324] md:whitespace-nowrap lg:text-[3.25rem] xl:text-[3.75rem]">
                                    Ten cadet colleges.{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        Equal voice.
                                    </em>
                                </h2>
                                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A4F5C]">
                                    Every constituent college holds an equal
                                    seat in the Central Secretariat.
                                </p>
                            </div>
                        </div>
                    </Reveal>
                )}

                {activeCollege && (
                    <div className={`${LANDING_SECTION_BODY} space-y-4`}>
                        {/* College menu: one crest per college */}
                        <div className="sticky top-[76px] z-30 -mx-5 border-b border-[#5E0A0A]/10 bg-[#FAF5F6]/95 px-5 backdrop-blur-md sm:static sm:z-auto sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
                            <div
                                ref={menuRef}
                                role="group"
                                aria-label="Choose a college"
                                className="-mx-1 flex snap-x [scrollbar-width:none] gap-1 overflow-x-auto px-1 py-1.5 sm:grid sm:grid-cols-5 sm:gap-2 sm:overflow-visible sm:py-0 sm:pb-2 lg:grid-cols-10 [&::-webkit-scrollbar]:hidden"
                            >
                                {filteredColleges.map((col) => {
                                    const active =
                                        col.short_name ===
                                        activeCollege.short_name;
                                    return (
                                        <button
                                            key={col.short_name}
                                            type="button"
                                            onClick={() =>
                                                selectCollege(
                                                    col.short_name,
                                                    true,
                                                )
                                            }
                                            aria-pressed={active}
                                            aria-label={`${col.name}, established ${col.established}`}
                                            className={`group relative flex w-[4.5rem] shrink-0 cursor-pointer snap-start flex-col items-center gap-1 rounded-xl px-1.5 pt-1.5 pb-2 text-center transition-colors duration-200 sm:w-auto sm:gap-2 sm:px-2 sm:pt-3 sm:pb-3.5 ${active ? 'bg-[#8B0505]/[0.06]' : 'hover:bg-brand-navy/[0.04]'}`}
                                        >
                                            <span
                                                className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_6px_18px_-8px_rgba(11,18,32,0.4)] ring-2 transition-all duration-200 group-hover:scale-105 sm:h-[4.5rem] sm:w-[4.5rem] ${active ? 'scale-105 ring-[#8B0505]' : 'ring-brand-navy/10'}`}
                                            >
                                                {col.logo_url ? (
                                                    <img
                                                        src={col.logo_url}
                                                        alt=""
                                                        loading="lazy"
                                                        className="h-full w-full object-contain p-1"
                                                    />
                                                ) : (
                                                    <span className="font-serif text-sm font-semibold text-brand-navy">
                                                        {col.short_name}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="min-w-0">
                                                <span
                                                    className={`block text-xs leading-tight font-semibold sm:text-[13px] ${active ? 'text-[#8B0505]' : 'text-brand-navy'}`}
                                                >
                                                    {col.name
                                                        .replace(
                                                            / Cadet College$/,
                                                            '',
                                                        )
                                                        .replace(
                                                            /^Mymensingh Girls.*/,
                                                            'Mymensingh',
                                                        )}
                                                </span>
                                                <span className="mt-0.5 hidden text-xs text-[#4A4F5C] sm:block">
                                                    Est. {col.established}
                                                </span>
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`absolute inset-x-5 bottom-0 h-0.5 rounded-full bg-[#8B0505] transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0'}`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Featured banner */}
                        <div
                            ref={featureRef}
                            className="relative isolate scroll-mt-44 overflow-hidden rounded-xl bg-brand-navy text-brand-cream-text ring-1 ring-brand-gold/30 sm:scroll-mt-24"
                            onTouchStart={(e) => {
                                swipeStart.current = {
                                    x: e.touches[0].clientX,
                                    y: e.touches[0].clientY,
                                };
                            }}
                            onTouchEnd={(e) => {
                                const start = swipeStart.current;
                                swipeStart.current = null;
                                if (!start) return;
                                const dx =
                                    e.changedTouches[0].clientX - start.x;
                                const dy =
                                    e.changedTouches[0].clientY - start.y;
                                // A clear sideways swipe changes college; vertical scrolling is untouched.
                                if (
                                    Math.abs(dx) > 60 &&
                                    Math.abs(dx) > Math.abs(dy) * 1.5
                                ) {
                                    stepCollege(dx < 0 ? 1 : -1);
                                }
                            }}
                        >
                            <div
                                key={activeCollege.short_name}
                                className="animate-in duration-150 fade-in"
                            >
                                {bannerPhoto ? (
                                    <>
                                        {/* Small card picture, already cached, shown until the wide one arrives. */}
                                        {placeholderPhoto && (
                                            <img
                                                src={placeholderPhoto}
                                                alt=""
                                                aria-hidden="true"
                                                className="absolute inset-0 -z-10 h-full w-full scale-105 object-cover blur-md"
                                            />
                                        )}
                                        <img
                                            src={bannerPhoto}
                                            alt={`${activeCollege.name} campus`}
                                            decoding="async"
                                            className="absolute inset-0 -z-10 h-full w-full animate-[heroZoom_9s_ease-out_forwards] object-cover motion-reduce:animate-none"
                                        />
                                    </>
                                ) : (
                                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_30%,rgba(247,148,29,0.25),transparent_55%)]" />
                                )}
                            </div>
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/55 to-black/30 lg:from-black/85 lg:via-black/35 lg:to-black/5" />
                            <div className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-black/45 to-transparent" />

                            <div className="flex min-h-[380px] flex-col justify-between p-5 sm:min-h-[400px] sm:p-10 lg:min-h-[440px] lg:p-12">
                                <div className="flex items-start justify-between text-xs tracking-[0.2em] uppercase">
                                    <span className="rounded-full bg-black/55 px-3.5 py-1 text-white shadow-sm backdrop-blur-sm">
                                        <span className="font-serif text-lg tracking-normal normal-case italic">
                                            {String(
                                                activeCollege.position,
                                            ).padStart(2, '0')}
                                        </span>
                                        <span className="text-[#F7F3EA]/75">
                                            {' '}
                                            / {CADET_COLLEGES_DATA.length}
                                        </span>
                                    </span>
                                    <span className="rounded-full bg-black/55 px-3.5 py-1.5 font-semibold text-white shadow-sm backdrop-blur-sm">
                                        Est. {activeCollege.established}
                                    </span>
                                </div>

                                <div
                                    key={activeCollege.short_name + '-info'}
                                    className="grid animate-in grid-cols-1 items-end gap-8 duration-200 fade-in slide-in-from-bottom-1 lg:grid-cols-12"
                                >
                                    <div className="lg:col-span-7">
                                        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
                                            <CollegeEmblem
                                                logo={activeCollege.logo_url}
                                                code={activeCollege.short_name}
                                                name={activeCollege.name}
                                                size={84}
                                            />
                                            <div>
                                                <h3 className="font-serif text-[1.75rem] leading-[1.05] font-medium sm:text-5xl">
                                                    {activeCollege.name}
                                                </h3>
                                                <p className="mt-2 font-serif text-lg text-[#FFC27D] italic">
                                                    {activeCollege.tagline}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="lg:col-span-5">
                                        <dl className="grid grid-cols-3 gap-4 border-t border-[#F7F3EA]/20 pt-5">
                                            {[
                                                {
                                                    k: 'Location',
                                                    v: activeCollege.location,
                                                },
                                                {
                                                    k: 'Region',
                                                    v: activeCollege.region,
                                                },
                                                // Shown only once the batch has confirmed the figure.
                                                ...(activeCollege.cadets
                                                    ? [
                                                          {
                                                              k: 'Intake ’97',
                                                              v: `${activeCollege.cadets} Cadets`,
                                                          },
                                                      ]
                                                    : []),
                                            ].map((d) => (
                                                <div key={d.k}>
                                                    <dt className="text-xs tracking-[0.2em] text-[#F7F3EA]/75 uppercase">
                                                        {d.k}
                                                    </dt>
                                                    <dd className="mt-1 text-sm font-medium">
                                                        {d.v}
                                                    </dd>
                                                </div>
                                            ))}
                                            {activeCollege.houseList.length ===
                                                0 && (
                                                <div className="col-span-3">
                                                    <dt className="text-xs tracking-[0.2em] text-[#F7F3EA]/75 uppercase">
                                                        Houses
                                                    </dt>
                                                    <dd className="mt-1 text-sm font-medium">
                                                        {activeCollege.houses}
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>
                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:mt-6">
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    aria-label="Previous college"
                                                    onClick={() =>
                                                        stepCollege(-1)
                                                    }
                                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/30 backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0B1220]"
                                                >
                                                    <ArrowRight className="h-4 w-4 rotate-180" />
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label="Next college"
                                                    onClick={() =>
                                                        stepCollege(1)
                                                    }
                                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/30 backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0B1220]"
                                                >
                                                    <ArrowRight className="h-4 w-4" />
                                                </button>
                                            </div>
                                            <div className="flex flex-row flex-wrap items-center gap-x-5 gap-y-2 sm:flex-col sm:items-end sm:gap-2">
                                                {typeof activeCollege.id ===
                                                    'number' && (
                                                    <ExploreLink
                                                        href={`/directory?college_id=${activeCollege.id}`}
                                                        light
                                                        internal={false}
                                                    >
                                                        Find batchmates
                                                    </ExploreLink>
                                                )}
                                                {activeCollege.website && (
                                                    <ExploreLink
                                                        href={
                                                            activeCollege.website
                                                        }
                                                        light
                                                    >
                                                        Official website
                                                    </ExploreLink>
                                                )}
                                                {activeCollege.association_url && (
                                                    <ExploreLink
                                                        href={
                                                            activeCollege.association_url
                                                        }
                                                        light
                                                    >
                                                        Ex-Cadet Association
                                                    </ExploreLink>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <LandingHouses
                            key={activeCollege.short_name}
                            houses={activeCollege.houseList}
                            fallbackImage={bannerPhoto}
                            collegeName={`${activeCollege.name.replace(/ Cadet College$/, '')} Cadet College`}
                        />
                    </div>
                )}

                <Reveal delay={200}>
                    <div className="mt-14 flex justify-center">
                        <PrimaryCta
                            as="button"
                            variant="gold"
                            onClick={openSignup}
                        >
                            Apply for membership
                        </PrimaryCta>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
