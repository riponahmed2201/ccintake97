import type { ReactNode } from 'react';
import {
    LANDING_CONTAINER,
    LANDING_GRID_GAP,
    LANDING_SECTION,
} from '@/components/landing/layout';
import { Reveal, SectionHeading } from '@/components/landing/primitives';
import { cn } from '@/lib/utils';
import type { StoryPhotoItem } from '@/components/landing/types';
import { StoryCarousel } from '@/components/landing/StoryCarousel';
import { CAMPUS_PHOTOS, HERO_SLIDES } from '@/components/landing/constants';
import {
    filled,
    paragraphs,
    withEmphasis,
} from '@/components/landing/emphasis';

export type AboutConfig = {
    eyebrow?: string | null;
    title?: string | null;
    body?: string | null;
};

/** One photo per cadet college, so every college sees its own campus. */
const MOSAIC_SOURCE = HERO_SLIDES.map((slide) => ({
    code: slide.college,
    // The 4:3 card crop fits the small mosaic cells better than the wide hero crop.
    src: CAMPUS_PHOTOS[slide.college] ?? slide.src,
    position: slide.position,
    name: slide.caption.split(' Cadet')[0],
}));

/** Photos in the order set in Admin → Cadet Colleges. The 1st and 6th take the wide slots. */
function orderedMosaic(
    order?: string[],
    covers?: Record<string, string | null>,
) {
    const rank = (code: string) => {
        const i = order?.indexOf(code) ?? -1;
        return i === -1
            ? 1000 + MOSAIC_SOURCE.findIndex((m) => m.code === code)
            : i;
    };
    return [...MOSAIC_SOURCE]
        .map((m) => ({ ...m, src: covers?.[m.code] ?? m.src }))
        .sort((a, b) => rank(a.code) - rank(b.code))
        .map((m, i) => ({ ...m, wide: i === 0 || i === 5 }));
}

export function LandingAbout({
    omitHeading = false,
    className,
    aside,
    config,
    collegeOrder,
    collegeCovers,
    storyPhotos,
}: {
    omitHeading?: boolean;
    className?: string;
    aside?: ReactNode;
    /** Values saved in Admin → Landing Sections; anything unset keeps the default copy. */
    config?: AboutConfig;
    /** College codes in display order (from Admin → Cadet Colleges). */
    collegeOrder?: string[];
    /** Main pictures set in Admin → Cadet Colleges, by college code. */
    collegeCovers?: Record<string, string | null>;
    /** Cadet photos from Admin → Our Story Photos. Without any, the college pictures are shown. */
    storyPhotos?: StoryPhotoItem[];
}) {
    const mosaic = orderedMosaic(collegeOrder, collegeCovers);
    const customBody = filled(config?.body);
    const customTitle = filled(config?.title);

    return (
        <section
            id={omitHeading ? undefined : 'about'}
            className={cn(
                LANDING_SECTION,
                'bg-white',
                omitHeading && 'scroll-mt-0',
                className,
            )}
        >
            <div className={LANDING_CONTAINER}>
                <div
                    className={`grid grid-cols-1 items-start lg:grid-cols-12 ${LANDING_GRID_GAP}`}
                >
                    <div className="lg:col-span-5">
                        {omitHeading ? (
                            <div className="space-y-3">
                                <p className="text-xs font-medium tracking-[0.26em] text-[#8B0505] uppercase">
                                    The Crucible · 1997–2003
                                </p>
                                <h2 className="font-serif text-3xl leading-tight font-medium text-[#091324] sm:text-4xl">
                                    Six years that forged a{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        lifetime.
                                    </em>
                                </h2>
                            </div>
                        ) : (
                            <SectionHeading
                                eyebrow={filled(config?.eyebrow) ?? 'Our story'}
                                title={
                                    customTitle ? (
                                        withEmphasis(
                                            customTitle,
                                            'font-normal text-[#8B0505] italic',
                                        )
                                    ) : (
                                        <>
                                            Bound by a{' '}
                                            <em className="font-normal text-[#8B0505] italic">
                                                shared
                                            </em>{' '}
                                            beginning.
                                        </>
                                    )
                                }
                            />
                        )}
                        <Reveal delay={100}>
                            {customBody ? (
                                paragraphs(customBody).map((para, i) => (
                                    <p
                                        key={i}
                                        className={cn(
                                            'text-lg leading-[1.75] text-[#4A4F5C]',
                                            i === 0
                                                ? omitHeading
                                                    ? 'mt-5'
                                                    : 'mt-8'
                                                : 'mt-4',
                                        )}
                                    >
                                        {para}
                                    </p>
                                ))
                            ) : (
                                <>
                                    <p
                                        className={cn(
                                            'text-lg leading-[1.75] text-[#4A4F5C]',
                                            omitHeading ? 'mt-5' : 'mt-8',
                                        )}
                                    >
                                        They arrived as Class 7 cadets:
                                        reveille, drill, prep and house life at
                                        Faujdarhat, Jhenaidah, Mirzapur,
                                        Rajshahi, Sylhet, Rangpur, Barishal,
                                        Pabna, Mymensingh Girls&apos; and
                                        Cumilla. Most passed out around 2003.
                                    </p>
                                    <p className="mt-4 text-lg leading-[1.75] text-[#4A4F5C]">
                                        ccIntake97 is their association — a
                                        verified directory, a way to find
                                        batchmates, and a home for welfare and
                                        the reunion planned for 2027.
                                    </p>
                                </>
                            )}
                            <blockquote className="mt-8 rounded-r-2xl border-l-2 border-brand-gold bg-slate-50 py-5 pr-6 pl-6 font-serif text-xl leading-snug text-brand-navy italic">
                                “No rank outside this room supersedes that of a
                                brother who stood the same cold morning muster
                                beside you.”
                                <footer className="mt-2.5 font-sans text-xs font-medium tracking-[0.2em] text-[#8B0505] uppercase not-italic">
                                    — Central Council Founding Charter
                                </footer>
                            </blockquote>
                            {omitHeading && aside}
                            {!omitHeading && (
                                <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-[#091324]/10 pt-6 sm:grid-cols-4">
                                    {[
                                        { v: '1997', l: 'Induction' },
                                        { v: '~2003', l: 'Passing out' },
                                        { v: 'Class 7', l: 'Entry' },
                                        { v: '10', l: 'Colleges' },
                                    ].map((st) => (
                                        <div key={st.l}>
                                            <dd className="font-serif text-2xl font-semibold text-[#091324]">
                                                {st.v}
                                            </dd>
                                            <dt className="mt-0.5 text-xs font-medium tracking-[0.18em] text-[#091324]/70 uppercase">
                                                {st.l}
                                            </dt>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </Reveal>
                    </div>

                    <div className="lg:col-span-7">
                        <Reveal delay={100}>
                            {storyPhotos && storyPhotos.length > 0 ? (
                                <StoryCarousel
                                    photos={storyPhotos}
                                    colleges={mosaic.map((m) => ({
                                        code: m.code,
                                        name: m.name,
                                        src: m.src,
                                    }))}
                                />
                            ) : (
                                <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] lg:h-[680px] lg:auto-rows-auto lg:grid-cols-4 lg:grid-rows-3">
                                    {mosaic.map((ph) => (
                                        <figure
                                            key={ph.code}
                                            className={cn(
                                                'group relative overflow-hidden rounded-xl bg-brand-navy ring-1 ring-brand-navy/10',
                                                ph.wide && 'col-span-2',
                                            )}
                                        >
                                            <img
                                                src={ph.src}
                                                alt={`${ph.name} Cadet College`}
                                                loading="lazy"
                                                style={{
                                                    objectPosition: ph.position,
                                                }}
                                                className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                            />
                                            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-14 pb-3">
                                                <span className="block text-[11px] font-semibold tracking-[0.2em] text-[#FFC27D] uppercase">
                                                    {ph.code}
                                                </span>
                                                <span className="block font-serif text-base leading-tight text-white">
                                                    {ph.name}
                                                </span>
                                            </figcaption>
                                        </figure>
                                    ))}
                                </div>
                            )}
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}
