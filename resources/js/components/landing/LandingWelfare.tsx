import { ShieldCheck } from 'lucide-react';
import {
    LANDING_CONTAINER,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import { CountUp, ExploreLink, Reveal } from '@/components/landing/primitives';
import { WELFARE_PILLARS } from '@/components/landing/constants';

export type WelfareItem = {
    figure: string;
    label: string;
    title: string;
    description: string;
};

export function LandingWelfare({
    omitHeading = false,
    className = '',
    items,
}: {
    omitHeading?: boolean;
    className?: string;
    /** Text edited in Admin → Landing Sections; icons stay fixed by position. */
    items?: WelfareItem[] | null;
}) {
    const pillars = WELFARE_PILLARS.map((d, i) => ({
        ...d,
        ...items?.[i],
    }));
    if (omitHeading) {
        return (
            <section className={`bg-white py-12 sm:py-16 ${className}`.trim()}>
                <div className={LANDING_CONTAINER}>
                    <Reveal>
                        <div className="flex flex-col justify-between gap-6 border-b border-[#091324]/10 pb-8 md:flex-row md:items-end">
                            <div className="max-w-2xl">
                                <p className="text-xs font-medium tracking-[0.26em] text-[#8B0505] uppercase">
                                    Endowment &amp; Mutual Aid
                                </p>
                                <h2 className="mt-2 font-serif text-3xl font-medium text-[#091324] sm:text-4xl">
                                    Four pillars of{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        brotherhood.
                                    </em>
                                </h2>
                                <p className="mt-3 text-base leading-relaxed text-[#4A4F5C]">
                                    Contributions are held by the association
                                    and used only for the purposes below.
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2.5 rounded-full bg-[#F8FAFC] px-4 py-2 text-sm font-semibold text-[#091324] ring-1 ring-[#5E0A0A]/35">
                                <ShieldCheck className="h-4 w-4 text-[#8B0505]" />
                                <span>Run by batchmates, for batchmates</span>
                            </div>
                        </div>
                    </Reveal>

                    <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {pillars.map((w, i) => {
                            const Icon = w.icon;
                            return (
                                <Reveal
                                    key={w.title}
                                    delay={i * 70}
                                    className="h-full"
                                >
                                    <article className="group flex h-full flex-col justify-between rounded-2xl bg-[#F8FAFC] p-6 ring-1 ring-[#091324]/[0.07] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md hover:ring-[#5E0A0A]/45">
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#091324] text-[#FFC27D] transition-colors group-hover:bg-[#8B0505] group-hover:text-white">
                                                    <Icon
                                                        className="h-5 w-5"
                                                        strokeWidth={1.6}
                                                    />
                                                </span>
                                                <span className="text-xs font-semibold tracking-[0.18em] text-[#8B0505] uppercase">
                                                    {w.label}
                                                </span>
                                            </div>
                                            <div className="mt-6 font-sans text-3xl font-bold tracking-tight text-[#091324] tabular-nums">
                                                <CountUp value={w.figure} />
                                            </div>
                                            <h3 className="mt-6 text-lg font-semibold text-[#091324]">
                                                {w.title}
                                            </h3>
                                            <p className="mt-2.5 text-sm leading-relaxed text-[#4A4F5C]">
                                                {w.description}
                                            </p>
                                        </div>
                                    </article>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            id="welfare"
            className={`relative isolate overflow-hidden bg-[#5E0A0A] text-white ${LANDING_SECTION}`}
        >
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(255,194,125,0.12),transparent_55%)]" />
            <span id="offers" className="sr-only absolute -top-24" />

            <div
                className={`flex flex-col justify-between ${LANDING_CONTAINER}`}
            >
                <Reveal>
                    <h2 className="max-w-3xl font-serif text-5xl leading-[1.02] font-medium tracking-[-0.01em] text-white lg:text-[4.25rem]">
                        We leave{' '}
                        <em className="font-normal text-[#FFC27D]">
                            no comrade
                        </em>{' '}
                        behind.
                    </h2>
                    <p className="mt-6 max-w-lg text-base leading-relaxed text-white/75">
                        Medical lifelines, protected futures for the children of
                        fallen batchmates, and privileges shared among our own.
                    </p>
                    <div className="mt-8">
                        <ExploreLink href="/contact" internal={false} light>
                            Support the Trust
                        </ExploreLink>
                    </div>
                </Reveal>

                <div
                    className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 ${LANDING_SECTION_BODY}`}
                >
                    {pillars.map((w, i) => {
                        const Icon = w.icon;
                        return (
                            <Reveal
                                key={w.title}
                                delay={i * 80}
                                className="h-full"
                            >
                                <article className="group flex h-full flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#FFC27D]/45 hover:bg-white/[0.11] hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.45)]">
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#FFC27D] transition-colors group-hover:bg-[#FFC27D] group-hover:text-[#5E0A0A]">
                                                <Icon
                                                    className="h-5 w-5"
                                                    strokeWidth={1.6}
                                                />
                                            </span>
                                            <span className="text-xs font-semibold tracking-[0.16em] text-[#FFC27D] uppercase">
                                                {w.label}
                                            </span>
                                        </div>
                                        {w.figure && (
                                            <div className="mt-6 font-sans text-3xl font-bold tracking-tight text-white tabular-nums">
                                                <CountUp value={w.figure} />
                                            </div>
                                        )}
                                        <h3 className="mt-6 text-lg font-semibold text-white">
                                            {w.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-white/75">
                                            {w.description}
                                        </p>
                                    </div>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
