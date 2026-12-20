import {
    LANDING_CONTAINER,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import {
    CountUp,
    Reveal,
    SectionHeading,
} from '@/components/landing/primitives';
import {
    Briefcase,
    Coins,
    Cpu,
    Globe2,
    Scale,
    Shield,
    Stethoscope,
} from 'lucide-react';

export type SectorItem = {
    title: string;
    count: string;
    unit: string;
    description: string;
    highlight?: string | null;
    icon?: string | null;
};

const ICONS: Record<string, typeof Briefcase> = {
    shield: Shield,
    stethoscope: Stethoscope,
    cpu: Cpu,
    globe: Globe2,
    coins: Coins,
    scale: Scale,
    briefcase: Briefcase,
};

export function LandingSectors({
    items,
}: { items?: SectorItem[] | null } = {}) {
    // Cards are managed in Admin → Professions.
    if (!items?.length) {
        return null;
    }

    return (
        <section
            id="sectors"
            className={`border-y border-[#5E0A0A]/[0.06] bg-[#FAF5F6] ${LANDING_SECTION}`}
        >
            <div className={LANDING_CONTAINER}>
                <SectionHeading
                    eyebrow="Where we lead"
                    title={
                        <>
                            Across{' '}
                            <em className="font-normal text-brand-gold-muted">
                                every sector.
                            </em>
                        </>
                    }
                    intro="Batchmates serving across professions, at home and abroad."
                />
                <div
                    className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 ${LANDING_SECTION_BODY}`}
                >
                    {items.map((s, i) => {
                        const Icon = ICONS[s.icon ?? ''] ?? Briefcase;
                        return (
                            <Reveal
                                key={s.title}
                                delay={i * 60}
                                className="h-full"
                            >
                                <article className="group flex h-full flex-col rounded-2xl border border-brand-navy/[0.08] bg-white p-7 shadow-[0_6px_24px_-14px_rgba(11,18,32,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#5E0A0A]/45 hover:shadow-[0_22px_48px_-22px_rgba(11,18,32,0.2)]">
                                    <div className="flex items-start justify-between gap-4">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#091324] text-[#FFC27D] transition-colors duration-300 group-hover:bg-[#8B0505] group-hover:text-white">
                                            <Icon
                                                className="h-5 w-5"
                                                strokeWidth={1.6}
                                            />
                                        </span>
                                        {s.count && (
                                            <div className="text-right">
                                                <div className="font-sans text-2xl font-bold tracking-tight text-brand-navy tabular-nums">
                                                    <CountUp value={s.count} />
                                                </div>
                                                <div className="text-xs font-semibold tracking-[0.16em] text-brand-navy/70 uppercase">
                                                    {s.unit}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="mt-6 text-lg font-semibold text-brand-navy">
                                        {s.title}
                                    </h3>
                                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4A4F5C]">
                                        {s.description}
                                    </p>
                                    <p className="mt-5 border-t border-brand-navy/[0.06] pt-3.5 text-xs font-medium tracking-wide text-brand-gold-muted">
                                        {s.highlight}
                                    </p>
                                </article>
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
