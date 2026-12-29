import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Facebook,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Youtube,
} from 'lucide-react';
import BrandMark from '@/components/brand-mark';
import { LANDING_CONTAINER } from '@/components/landing/layout';
import { BrandRibbon } from '@/components/landing/primitives';
import { ScrollToTop } from '@/components/scroll-to-top';
import { telHref, useSiteContact } from '@/hooks/use-site-contact';

export function LandingFooter() {
    const site = useSiteContact();
    // Footer copy and social links, edited in Admin → Landing Sections → Footer & Social.
    const { siteFooter, auth } = usePage().props as unknown as {
        auth?: { user?: unknown };
        siteFooter?: {
            description?: string | null;
            facebook_url?: string | null;
            linkedin_url?: string | null;
            youtube_url?: string | null;
            show_reunion?: boolean;
            show_committee?: boolean;
        };
    };
    const socials = [
        { href: siteFooter?.facebook_url, label: 'Facebook', Icon: Facebook },
        { href: siteFooter?.linkedin_url, label: 'LinkedIn', Icon: Linkedin },
        { href: siteFooter?.youtube_url, label: 'YouTube', Icon: Youtube },
    ].filter((s): s is typeof s & { href: string } => !!s.href);

    return (
        <footer className="relative overflow-hidden bg-gradient-to-b from-[#2A0606] via-[#160505] to-[#0C0303] text-brand-cream-text">
            <BrandRibbon className="absolute inset-x-0 top-0" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,194,125,0.08),transparent_55%)]" />
            <div
                className={`relative ${LANDING_CONTAINER} pt-20 pb-10 sm:pt-24 lg:pt-28`}
            >
                <div className="grid grid-cols-1 gap-12 border-b border-white/[0.1] pb-12 md:grid-cols-12 lg:pb-16">
                    <div className="md:col-span-5">
                        <div className="flex items-center gap-4">
                            <BrandMark
                                tone="light"
                                className="h-24 w-24 shrink-0 sm:h-28 sm:w-28"
                            />
                            <div>
                                <div className="font-brand text-2xl font-semibold text-white sm:text-[26px]">
                                    ccIntake
                                    <span className="text-[#FFC27D] [font-variant-numeric:lining-nums]">
                                        97
                                    </span>
                                </div>
                                <div className="mt-0.5 text-xs tracking-[0.26em] text-white/60 uppercase">
                                    Cadet College Alumni Association
                                </div>
                                <div className="mt-1 font-serif text-sm text-[#FFC27D] italic">
                                    Friends Forever
                                </div>
                            </div>
                        </div>
                        <p className="mt-7 max-w-sm text-sm leading-relaxed text-white/75">
                            {siteFooter?.description ||
                                'The central association uniting the officers, physicians, engineers, diplomats and leaders who entered the cadet colleges of Bangladesh in 1997.'}
                        </p>
                        {socials.length > 0 && (
                            <div className="mt-5 flex gap-2.5">
                                {socials.map(({ href, label, Icon }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={label}
                                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 transition-all duration-300 hover:border-[#FFC27D] hover:bg-[#FFC27D] hover:text-[#2A0606]"
                                    >
                                        <Icon className="h-4 w-4" />
                                    </a>
                                ))}
                            </div>
                        )}
                        <Link
                            href="/?signup=1"
                            className="group mt-6 inline-flex items-center gap-2 rounded-full border border-[#FFC27D]/25 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-[#FFC27D] transition-all duration-300 hover:border-[#FFC27D] hover:bg-[#FFC27D] hover:text-[#2A0606]"
                        >
                            Apply for membership{' '}
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                    </div>
                    {[
                        {
                            h: 'Association',
                            links: [
                                ['/about', 'About'],
                                ['/colleges', 'Colleges'],
                                ['/gallery', 'Gallery'],
                                ['/contact', 'Contact'],
                            ],
                        },
                        {
                            h: 'Activities',
                            links: [
                                ['/#news', 'News & ventures'],
                                ['/directory', 'Member directory'],
                                ...(siteFooter?.show_committee
                                    ? [['/#constitution', 'Charter']]
                                    : []),
                                ...(siteFooter?.show_reunion
                                    ? [['/#reunion', 'Reunion 2027']]
                                    : []),
                            ],
                        },
                    ].map((col) => (
                        <div key={col.h} className="md:col-span-2">
                            <h4 className="text-xs font-semibold tracking-[0.22em] text-[#FFC27D] uppercase">
                                {col.h}
                            </h4>
                            <ul className="mt-5 space-y-3 text-sm">
                                {col.links.map(([href, label]) => (
                                    <li key={href}>
                                        {href.includes('#') ? (
                                            <a
                                                href={href}
                                                className="text-white/75 transition-colors hover:text-white"
                                            >
                                                {label}
                                            </a>
                                        ) : (
                                            <Link
                                                href={href}
                                                className="text-white/75 transition-colors hover:text-white"
                                            >
                                                {label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div className="md:col-span-3">
                        <h4 className="text-xs font-semibold tracking-[0.22em] text-[#FFC27D] uppercase">
                            Portal &amp; Secretariat
                        </h4>
                        <ul className="mt-5 space-y-3 text-sm">
                            <li>
                                <Link
                                    href="/login"
                                    className="text-white/75 transition-colors hover:text-white"
                                >
                                    Member sign in
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/contact"
                                    className="text-white/75 transition-colors hover:text-white"
                                >
                                    Contact secretariat
                                </Link>
                            </li>
                            {!!auth?.user && (
                                <li>
                                    <Link
                                        href="/user-manual"
                                        className="text-white/75 transition-colors hover:text-white"
                                    >
                                        User manual
                                    </Link>
                                </li>
                            )}
                        </ul>
                        <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4.5 text-sm text-white/80 backdrop-blur-sm">
                            <a
                                href={`mailto:${site.email}`}
                                className="flex items-center gap-2.5 transition-colors hover:text-white"
                            >
                                <Mail className="h-4 w-4 shrink-0 text-[#FFC27D]" />
                                <span>{site.email}</span>
                            </a>
                            <div className="flex items-start gap-2.5">
                                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC27D]" />
                                <span className="flex flex-col gap-1.5">
                                    {site.phones.map((n) => (
                                        <a
                                            key={n}
                                            href={telHref(n)}
                                            className="transition-colors hover:text-white"
                                        >
                                            {n}
                                        </a>
                                    ))}
                                </span>
                            </div>
                            {site.address && (
                                <div className="flex items-start gap-2.5 text-white/65">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC27D]" />
                                    <span>{site.address}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-start justify-between gap-3 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:pr-16">
                    <span>
                        © {new Date().getFullYear()} CCINTAKE97.COM · All rights
                        reserved
                    </span>
                    <span className="tracking-[0.22em] text-[#FFC27D]/85 uppercase">
                        Fidelitas et Disciplina · Class of 1997
                    </span>
                </div>
            </div>
            <ScrollToTop />
        </footer>
    );
}
