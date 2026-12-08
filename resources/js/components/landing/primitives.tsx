import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export function Reveal({
    children,
    className = '',
    delay = 0,
}: {
    children: React.ReactNode;
    className?: string;
    delay?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setVisible(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}
        >
            {children}
        </div>
    );
}

/**
 * Counts the first number inside `value` up from zero when it scrolls into view, keeping any
 * prefix/suffix ("৳42M+", "12,000+"). Values without a number ("—", "Alumni") render as-is.
 * Honours prefers-reduced-motion and shows the final value if animation can't run.
 */
export function CountUp({
    value,
    duration = 1600,
    className,
}: {
    value: string;
    duration?: number;
    className?: string;
}) {
    // Calendar years (1997, 2027) read oddly when counted up from zero, so they render as-is.
    const isYear = /^(19|20)\d{2}$/.test(value.trim());
    const match = isYear ? null : value.match(/\d[\d,]*(?:\.\d+)?/);
    const ref = useRef<HTMLSpanElement>(null);
    const [shown, setShown] = useState<number | null>(null);

    const raw = match?.[0] ?? '';
    const target = match ? parseFloat(raw.replace(/,/g, '')) : 0;
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    const useCommas = raw.includes(',');

    useLayoutEffect(() => {
        if (
            !raw ||
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        setShown(0);
    }, [raw]);

    useEffect(() => {
        const node = ref.current;
        if (!raw || shown === null || !node) return;

        let frame = 0;
        const run = () => {
            const start = performance.now();
            const tick = (now: number) => {
                const t = Math.min((now - start) / duration, 1);
                setShown(target * (1 - Math.pow(1 - t, 3)));
                if (t < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    run();
                }
            },
            { threshold: 0.4 },
        );
        observer.observe(node);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
        // Start once, after the layout effect has reset the number to zero.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shown === null, target, duration]);

    if (!match) {
        return <span className={className}>{value}</span>;
    }

    const current = shown ?? target;
    const formatted = current.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: useCommas,
    });

    return (
        <span ref={ref} className={className} aria-label={value}>
            {value.slice(0, match.index)}
            {formatted}
            {value.slice((match.index ?? 0) + raw.length)}
        </span>
    );
}

/** Thin multicolour strip taken from the five petals of the 97 Intake logo. */
export function BrandRibbon({ className = '' }: { className?: string }) {
    return (
        <div className={`flex h-1 w-full ${className}`} aria-hidden="true">
            {['#24429A', '#0E9547', '#EC1C24', '#FDCB0A', '#F7941D'].map(
                (c) => (
                    <span
                        key={c}
                        className="flex-1"
                        style={{ backgroundColor: c }}
                    />
                ),
            )}
        </div>
    );
}

export function SectionHeading({
    index,
    eyebrow,
    title,
    intro,
    light = false,
    align = 'left',
    action,
    titleTag: TitleTag = 'h2',
    reveal = true,
}: {
    index?: string;
    eyebrow?: string;
    title: React.ReactNode;
    intro?: string;
    light?: boolean;
    align?: 'left' | 'center';
    action?: React.ReactNode;
    titleTag?: 'h1' | 'h2';
    reveal?: boolean;
}) {
    const centered = align === 'center';
    const shell = `flex flex-col gap-8 ${centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`;
    const content = (
        <>
            <div
                className={`max-w-3xl space-y-5 ${centered ? 'flex flex-col items-center' : 'min-w-0'}`}
            >
                {(index || eyebrow) && (
                    <div
                        className={`inline-flex items-center gap-3 ${centered ? 'justify-center' : ''}`}
                    >
                        <span
                            className={`h-px w-7 ${light ? 'bg-brand-gold-bright/60' : 'bg-[#5E0A0A]'}`}
                        />
                        <p
                            className={`text-xs font-semibold uppercase ${light ? 'text-brand-gold-bright/85' : 'text-brand-gold-muted'} ${
                                centered
                                    ? 'tracking-[0.28em]'
                                    : 'tracking-[0.22em] sm:tracking-[0.28em]'
                            }`}
                        >
                            {[index, eyebrow].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                )}
                <TitleTag
                    className={`font-serif text-4xl leading-[1.05] font-medium tracking-[-0.01em] sm:text-5xl lg:text-[3.5rem] ${
                        light ? 'text-[#F7F3EA]' : 'text-[#0B1220]'
                    }`}
                >
                    {title}
                </TitleTag>
                {intro && (
                    <p
                        className={`max-w-2xl text-base leading-relaxed sm:text-base ${light ? 'text-[#F7F3EA]/60' : 'text-[#4A4F5C]'}`}
                    >
                        {intro}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </>
    );

    if (!reveal) {
        return <div className={shell}>{content}</div>;
    }

    return <Reveal className={shell}>{content}</Reveal>;
}

export function GhostLink({
    href,
    children,
    light = false,
    internal = false,
}: {
    href: string;
    children: React.ReactNode;
    light?: boolean;
    internal?: boolean;
}) {
    const cls = `group inline-flex items-center gap-2 border-b pb-1 text-sm font-medium tracking-wide transition-colors ${
        light
            ? 'border-[#FFC27D]/40 text-[#F7F3EA] hover:border-[#FFC27D]'
            : 'border-[#0B1220]/20 text-[#0B1220] hover:border-[#8B0505]'
    }`;
    const inner = (
        <>
            {children}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </>
    );
    return internal ? (
        <a href={href} className={cls}>
            {inner}
        </a>
    ) : (
        <Link href={href} className={cls}>
            {inner}
        </Link>
    );
}

export function ExploreLink({
    href,
    children,
    light = false,
    internal = true,
}: {
    href: string;
    children: React.ReactNode;
    light?: boolean;
    internal?: boolean;
}) {
    const cls = `group inline-flex items-center gap-2 text-sm font-medium ${light ? 'text-[#F7F3EA]' : 'text-[#0B1220]'}`;
    const inner = (
        <>
            <span
                className={`relative pb-1 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:transition-transform after:duration-500 group-hover:after:scale-x-50 ${light ? 'after:bg-[#F7F3EA]' : 'after:bg-[#0B1220]'}`}
            >
                {children}
            </span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </>
    );
    return internal ? (
        <a href={href} className={cls}>
            {inner}
        </a>
    ) : (
        <Link href={href} className={cls}>
            {inner}
        </Link>
    );
}

export function CollegeEmblem({
    logo,
    code,
    name,
    size = 88,
}: {
    logo?: string | null;
    code: string;
    name: string;
    size?: number;
}) {
    const [failed, setFailed] = useState(false);
    const showLogo = !!logo && !failed;
    const inset = Math.round(size * 0.1);
    const fontSize = Math.round(size * (code.length > 3 ? 0.2 : 0.26));
    return (
        <div
            className="relative shrink-0"
            style={{ width: size, height: size }}
        >
            <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 h-full w-full transition-transform duration-[1200ms] ease-out group-hover:rotate-[30deg]"
                aria-hidden="true"
            >
                <circle
                    cx="50"
                    cy="50"
                    r="48.5"
                    fill="none"
                    stroke="#5E0A0A"
                    strokeWidth="0.6"
                    opacity="0.55"
                />
                {Array.from({ length: 48 }).map((_, i) => {
                    const a = (i * 7.5 * Math.PI) / 180;
                    const r2 = i % 4 === 0 ? 44 : 45.5;
                    // Rounded so server and browser Math.sin/cos agree on the printed value (hydration-safe).
                    const pt = (radius: number, fn: (n: number) => number) =>
                        (50 + radius * fn(a)).toFixed(3);
                    return (
                        <line
                            key={i}
                            x1={pt(47, Math.cos)}
                            y1={pt(47, Math.sin)}
                            x2={pt(r2, Math.cos)}
                            y2={pt(r2, Math.sin)}
                            stroke="#5E0A0A"
                            strokeWidth="0.6"
                            opacity="0.6"
                        />
                    );
                })}
            </svg>
            <div
                style={{ inset }}
                className={`absolute flex items-center justify-center overflow-hidden rounded-full shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] ring-1 ring-[#5E0A0A]/50 ${
                    showLogo
                        ? 'bg-white'
                        : 'bg-gradient-to-br from-[#5E0A0A] via-[#2A0606] to-[#1A0505]'
                }`}
            >
                {showLogo ? (
                    <img
                        src={logo!}
                        alt={`${name} crest`}
                        loading="lazy"
                        onError={() => setFailed(true)}
                        className="h-full w-full object-contain p-[8%]"
                    />
                ) : (
                    <span
                        style={{ fontSize }}
                        className="bg-gradient-to-b from-[#FFC27D] to-[#F7941D] bg-clip-text font-serif leading-none font-medium text-transparent"
                    >
                        {code}
                    </span>
                )}
            </div>
        </div>
    );
}

export const initialsOf = (name?: string) =>
    (name || '')
        .replace(/^(Brig\.|Gen\.|Dr\.|Barrister|\(Retd\.\))\s*/g, '')
        .split(' ')
        .filter((n) => /^[A-Za-z]/.test(n) && !n.includes('.'))
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'CC';
