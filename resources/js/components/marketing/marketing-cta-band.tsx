import { Link } from '@inertiajs/react';
import { PrimaryCta } from '@/components/landing/cta';
import { LANDING_CONTAINER } from '@/components/landing/layout';

export function MarketingCtaBand({
    title,
    description,
    links,
}: {
    title: string;
    description: string;
    links?: { href: string; label: string }[];
}) {
    return (
        <section className="relative isolate overflow-hidden border-t border-[#8B0505]/10 bg-[#FAF5F6] py-16 text-brand-navy sm:py-20">
            <div className="pointer-events-none absolute -top-32 right-0 -z-10 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(247,148,29,0.14),transparent_65%)]" />
            <div
                className={`${LANDING_CONTAINER} flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center`}
            >
                <div className="max-w-xl">
                    <p className="text-xs font-semibold tracking-[0.24em] text-[#8B0505] uppercase">
                        Next steps
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-medium text-brand-navy sm:text-4xl">
                        {title}
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-[#4A4F5C]">
                        {description}
                    </p>
                    {links && links.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-3">
                            {links.map((l) => (
                                <Link
                                    key={l.href}
                                    href={l.href}
                                    className="rounded-full border border-[#8B0505]/25 bg-white px-4 py-1.5 text-sm font-medium text-[#8B0505] transition-colors hover:border-[#8B0505]/60 hover:bg-[#8B0505]/5"
                                >
                                    {l.label}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
                <PrimaryCta
                    as="link"
                    href="/?signup=1"
                    variant="gold"
                    className="shrink-0 !px-8 !py-4"
                >
                    Join the association
                </PrimaryCta>
            </div>
        </section>
    );
}
