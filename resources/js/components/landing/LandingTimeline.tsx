import {
    LANDING_CONTAINER,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import { Reveal, SectionHeading } from '@/components/landing/primitives';
import { TIMELINE_MILESTONES } from '@/components/landing/constants';
import type { CmsMilestoneItem } from '@/components/landing/types';

export function LandingTimeline({
    className = '',
    milestones,
}: {
    className?: string;
    milestones?: CmsMilestoneItem[];
}) {
    const items: CmsMilestoneItem[] =
        milestones && milestones.length > 0 ? milestones : TIMELINE_MILESTONES;
    return (
        <section className={`${LANDING_SECTION} bg-white ${className}`.trim()}>
            <div className={LANDING_CONTAINER}>
                <SectionHeading
                    eyebrow="Since 1997"
                    title={
                        <>
                            From induction{' '}
                            <em className="font-normal text-[#8B0505]">
                                to 2027.
                            </em>
                        </>
                    }
                    align="center"
                    intro="Class 7 in 1997, passing out around 2003, and a reunion planned for the thirtieth year."
                />

                <div className={LANDING_SECTION_BODY}>
                    <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-7">
                        {items.map((m, i) => {
                            const highlighted =
                                m.is_highlighted ?? i === items.length - 1;
                            return (
                                <Reveal key={m.year} delay={i * 90}>
                                    <li
                                        className={`relative flex h-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
                                            highlighted
                                                ? 'border-[#FFC27D]/35 bg-[#5E0A0A] text-white shadow-[0_24px_50px_-20px_rgba(94,10,10,0.5)]'
                                                : 'border-[#0B1220]/[0.07] bg-[#F8FAFC]/75 hover:border-[#5E0A0A]/45 hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(11,18,32,0.14)]'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-3 py-1 font-sans text-xs font-bold tracking-[0.18em] uppercase tabular-nums ${
                                                        highlighted
                                                            ? 'bg-white/10 text-[#FFC27D]'
                                                            : 'bg-[#091324]/[0.06] text-[#8B0505]'
                                                    }`}
                                                >
                                                    {String(i + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <span
                                                    className={`font-sans text-3xl font-bold tracking-tight tabular-nums ${highlighted ? 'text-[#FFC27D]' : 'text-[#091324]'}`}
                                                >
                                                    {m.year}
                                                </span>
                                            </div>
                                            <h3
                                                className={`mt-5 text-lg font-semibold ${highlighted ? 'text-white' : 'text-[#091324]'}`}
                                            >
                                                {m.title}
                                            </h3>
                                            <p
                                                className={`mt-1 text-xs font-semibold tracking-[0.18em] uppercase ${highlighted ? 'text-[#FFC27D]/80' : 'text-[#8B0505]'}`}
                                            >
                                                {m.tagline}
                                            </p>
                                            <p
                                                className={`mt-3 text-sm leading-relaxed ${highlighted ? 'text-[#F7F3EA]/75' : 'text-[#4A4F5C]'}`}
                                            >
                                                {m.description}
                                            </p>
                                        </div>
                                    </li>
                                </Reveal>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </section>
    );
}
