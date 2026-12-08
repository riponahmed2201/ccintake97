import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { LANDING_CONTAINER } from '@/components/landing/layout';
import { CountUp, SectionHeading } from '@/components/landing/primitives';

type Stat = { value: string; label: string };

export function MarketingPageHero({
    image,
    eyebrow,
    title,
    intro,
    stats,
    showStats = false,
    breadcrumb,
    imageStrength = 35,
}: {
    image: string;
    eyebrow: string;
    title: ReactNode;
    intro: string;
    stats?: Stat[];
    /** Stats are only rendered when a page opts in, so placeholder figures never appear by accident. */
    showStats?: boolean;
    breadcrumb?: string;
    /** Photo opacity in percent. */
    imageStrength?: number;
}) {
    return (
        <section className="relative isolate overflow-hidden bg-[#091324] text-[#F8F5EE]">
            <div className="pointer-events-none absolute inset-0 -z-10">
                <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                    style={{ opacity: imageStrength / 100 }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#060B15] via-[#091324]/85 to-[#091324]/40" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091324] via-[#091324]/20 to-[#091324]/55" />
            </div>
            <div
                className={`${LANDING_CONTAINER} pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28`}
            >
                {breadcrumb && (
                    <nav aria-label="Breadcrumb" className="mb-6">
                        <ol className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-white/65">
                            <li>
                                <Link
                                    href="/"
                                    className="transition-colors hover:text-white"
                                >
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">
                                <ChevronRight className="h-3.5 w-3.5" />
                            </li>
                            <li aria-current="page" className="text-white">
                                {breadcrumb}
                            </li>
                        </ol>
                    </nav>
                )}
                <div className="max-w-3xl">
                    <SectionHeading
                        reveal={false}
                        titleTag="h1"
                        light
                        eyebrow={eyebrow}
                        title={title}
                        intro={intro}
                    />
                </div>
                {showStats && stats && stats.length > 0 && (
                    <dl className="mt-12 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-4">
                        {stats.map((st) => (
                            <div key={st.label}>
                                <dd className="font-sans text-3xl font-bold tracking-tight text-white tabular-nums">
                                    <CountUp value={st.value} />
                                </dd>
                                <dt className="mt-1 text-xs font-medium tracking-[0.2em] text-[#FFC27D] uppercase">
                                    {st.label}
                                </dt>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </section>
    );
}
