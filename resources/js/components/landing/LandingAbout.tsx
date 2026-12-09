import type { ReactNode } from 'react';
import {
    LANDING_CONTAINER,
    LANDING_GRID_GAP,
    LANDING_SECTION,
} from '@/components/landing/layout';
import { Reveal, SectionHeading } from '@/components/landing/primitives';
import { assetUrl, cn } from '@/lib/utils';
import { filled, paragraphs, withEmphasis } from '@/components/landing/emphasis';

export type AboutConfig = {
    eyebrow?: string | null;
    title?: string | null;
    body?: string | null;
    mosaic_1_caption?: string | null;
    mosaic_2_caption?: string | null;
    mosaic_3_caption?: string | null;
    mosaic_1_image?: string | null;
    mosaic_2_image?: string | null;
    mosaic_3_image?: string | null;
};

const MOSAIC = [
    {
        src: assetUrl('/images/campus/cadets-in-class.jpg'),
        alt: 'Cadets in a classroom',
        caption: 'Prep hour',
        cls: 'col-span-3 row-span-2',
    },
    {
        src: assetUrl('/images/campus/flag-raising.jpg'),
        alt: 'Flag raising ceremony',
        caption: 'Morning colours',
        cls: 'col-span-2',
    },
    {
        src: assetUrl('/images/campus/athletes-contingent.jpg'),
        alt: 'Athletes contingent on parade',
        caption: 'Inter-house athletics',
        cls: 'col-span-2',
    },
];

export function LandingAbout({
    omitHeading = false,
    className,
    aside,
    config,
}: {
    omitHeading?: boolean;
    className?: string;
    aside?: ReactNode;
    /** Values saved in Admin → Landing Sections; anything unset keeps the default copy. */
    config?: AboutConfig;
}) {
    const mosaic = MOSAIC.map((ph, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        return {
            ...ph,
            src: filled(config?.[`mosaic_${n}_image`]) ?? ph.src,
            caption: filled(config?.[`mosaic_${n}_caption`]) ?? ph.caption,
        };
    });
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
                                They arrived as Class 7 cadets: reveille, drill,
                                prep and house life at Faujdarhat, Jhenaidah,
                                Mirzapur, Rajshahi, Sylhet, Rangpur, Barishal,
                                Pabna, Mymensingh Girls&apos; and Cumilla. Most
                                passed out around 2003.
                            </p>
                            <p className="mt-4 text-lg leading-[1.75] text-[#4A4F5C]">
                                ccIntake97 is their association — a verified
                                directory, a way to find batchmates, and a home
                                for welfare and the reunion planned for 2027.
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
                                            <dt className="mt-0.5 text-xs tracking-[0.18em] text-[#091324]/50 uppercase">
                                                {st.l}
                                            </dt>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </Reveal>
                    </div>

                    <div className="-mx-5 sm:-mx-8 lg:col-span-7 lg:mx-0">
                        <Reveal delay={100}>
                            <div className="grid h-[520px] grid-cols-5 grid-rows-2 gap-3 sm:h-[600px] lg:h-[660px]">
                                {mosaic.map((ph) => (
                                    <figure
                                        key={ph.src}
                                        className={`group relative overflow-hidden rounded-xl bg-brand-navy ring-1 ring-brand-navy/10 ${ph.cls}`}
                                    >
                                        <img
                                            src={ph.src}
                                            alt={ph.alt}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                        />
                                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent px-5 pt-12 pb-4">
                                            <span className="block text-xs font-medium tracking-[0.2em] text-white/80 uppercase">
                                                {ph.caption}
                                            </span>
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}
