import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    CalendarDays,
    ChevronDown,
    HeartHandshake,
    IdCard,
    Medal,
    Network,
    Scale,
    ShieldCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PrimaryCta } from '@/components/landing/cta';
import {
    LANDING_CONTAINER,
    LANDING_SECTION,
    LANDING_SECTION_BODY,
} from '@/components/landing/layout';
import { Reveal, SectionHeading } from '@/components/landing/primitives';

type Card = { icon: LucideIcon; title: string; text: string };

const WHAT_WE_DO: Card[] = [
    {
        icon: BadgeCheck,
        title: 'A verified directory',
        text: 'Find batchmates across all ten colleges. Every member is reviewed by the Secretariat first, and only signed-in members can browse the directory.',
    },
    {
        icon: HeartHandshake,
        title: 'Welfare & support',
        text: 'Emergency medical support, education for the children of fallen batchmates, and relief in times of national crisis, organised through the Secretariat.',
    },
    {
        icon: CalendarDays,
        title: 'Reunion 2027',
        text: 'Thirty years after induction: a gathering of batchmates, families and faculty, planned for 2027 in Dhaka.',
    },
    {
        icon: Network,
        title: 'A member network',
        text: 'Events, news, a business directory and mentorship, all inside the member portal.',
    },
];

const VALUES: Card[] = [
    {
        icon: Medal,
        title: 'Discipline & honour',
        text: 'Forged on the drill square. Reveille, prep and house life are habits we still share.',
    },
    {
        icon: Scale,
        title: 'Equal standing',
        text: 'Ten colleges, one voice. Every college holds an equal seat in the Central Secretariat.',
    },
    {
        icon: ShieldCheck,
        title: '1997 affinity',
        text: 'Verified batchmates only. Membership is exclusive to the 1997 intake.',
    },
];

const STEPS: Card[] = [
    {
        icon: UserPlus,
        title: 'Create your account',
        text: 'Sign up with your name, email and a password. It takes a minute.',
    },
    {
        icon: IdCard,
        title: 'Add your cadet details',
        text: 'After signing in, choose your cadet college and enter your cadet number, plus a reference if you have one.',
    },
    {
        icon: BadgeCheck,
        title: 'Get verified',
        text: 'The Secretariat reviews your details. Once approved you get your membership ID and access to the member directory.',
    },
];

export const ABOUT_FAQ: { q: string; a: string }[] = [
    {
        q: 'Who can join?',
        a: 'Membership is exclusive to cadets of the 1997 intake from our ten cadet colleges. Every application is reviewed before it is approved.',
    },
    {
        q: 'How are members verified?',
        a: 'You declare your cadet college and cadet number when you apply. The Secretariat reviews them and either approves your membership or asks for more information. You can follow the status in your member portal.',
    },
    {
        q: 'What is the membership ID?',
        a: 'A code such as CCR 97 23 1092: your college abbreviation, 97 for the universal 1997 intake, your college’s own intake number, and your cadet number.',
    },
    {
        q: 'Who can see my details?',
        a: 'Only signed-in, verified members can browse the directory; visitors see nothing about members. For each detail, such as phone, email or workplace, you choose whether it is private, visible to your connections, or visible to all verified members.',
    },
    {
        q: 'My college or details look wrong. What should I do?',
        a: 'Write to the Secretariat from the Contact page and we will help you correct them.',
    },
];

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
    return (
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#091324] text-[#FFC27D] transition-colors duration-300 group-hover:bg-[#5E0A0A] group-hover:text-white">
            <Icon className="h-5 w-5" strokeWidth={1.6} />
        </span>
    );
}

export function AboutWhatWeDo() {
    return (
        <section className={`${LANDING_SECTION} bg-white`}>
            <div className={LANDING_CONTAINER}>
                <SectionHeading
                    eyebrow="What we do"
                    title={
                        <>
                            One association,{' '}
                            <em className="font-normal text-[#8B0505]">
                                four promises.
                            </em>
                        </>
                    }
                    intro="ccIntake97 exists so that a cohort scattered across professions and continents stays one cohort."
                />
                <div
                    className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 ${LANDING_SECTION_BODY}`}
                >
                    {WHAT_WE_DO.map((c, i) => (
                        <Reveal key={c.title} delay={i * 70} className="h-full">
                            <article className="group flex h-full flex-col rounded-2xl border border-brand-navy/[0.08] bg-white p-7 shadow-[0_6px_24px_-14px_rgba(11,18,32,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#5E0A0A]/45 hover:shadow-[0_22px_48px_-22px_rgba(11,18,32,0.2)]">
                                <IconTile icon={c.icon} />
                                <h3 className="mt-6 text-lg font-semibold text-brand-navy">
                                    {c.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#4A4F5C]">
                                    {c.text}
                                </p>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

/** Compact values + onward links, shown under the quote in the story card. */
export function AboutStoryAside() {
    return (
        <div className="mt-8 border-t border-brand-navy/10 pt-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#8B0505] uppercase">
                What we stand for
            </p>
            <ul className="mt-4 space-y-4">
                {VALUES.map((v) => {
                    const Icon = v.icon;
                    return (
                        <li key={v.title} className="flex items-start gap-3.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#091324] text-[#FFC27D]">
                                <Icon className="h-4 w-4" strokeWidth={1.7} />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold text-brand-navy">
                                    {v.title}
                                </h3>
                                <p className="mt-0.5 text-sm leading-relaxed text-[#4A4F5C]">
                                    {v.text}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[#8B0505]">
                <Link
                    href="/colleges"
                    className="group inline-flex items-center gap-1.5"
                >
                    Meet the ten colleges{' '}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                    href="/gallery"
                    className="group inline-flex items-center gap-1.5"
                >
                    See the gallery{' '}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
            </div>
        </div>
    );
}

export function AboutHowToJoin() {
    return (
        <section id="join" className={`${LANDING_SECTION} bg-white`}>
            <div className={LANDING_CONTAINER}>
                <SectionHeading
                    eyebrow="How to join"
                    align="center"
                    title={
                        <>
                            Three steps to{' '}
                            <em className="font-normal text-[#8B0505]">
                                your place in the batch.
                            </em>
                        </>
                    }
                />
                <ol
                    className={`grid grid-cols-1 gap-6 md:grid-cols-3 ${LANDING_SECTION_BODY}`}
                >
                    {STEPS.map((s, i) => (
                        <Reveal key={s.title} delay={i * 90} className="h-full">
                            <li className="relative h-full rounded-2xl border border-brand-navy/[0.08] bg-[#F8FAFC] p-7">
                                <div className="flex items-center justify-between">
                                    <IconTile icon={s.icon} />
                                    <span
                                        className="font-sans text-4xl font-bold text-[#8B0505]/15 tabular-nums"
                                        aria-hidden="true"
                                    >
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                </div>
                                <h3 className="mt-6 text-lg font-semibold text-brand-navy">
                                    <span className="sr-only">
                                        Step {i + 1}:{' '}
                                    </span>
                                    {s.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#4A4F5C]">
                                    {s.text}
                                </p>
                            </li>
                        </Reveal>
                    ))}
                </ol>
                <div className="mt-10 flex justify-center">
                    <PrimaryCta as="link" href="/?signup=1" variant="gold">
                        Apply for membership
                    </PrimaryCta>
                </div>
            </div>
        </section>
    );
}

export function AboutFaq() {
    return (
        <section
            id="faq"
            className={`${LANDING_SECTION} scroll-mt-20 bg-[#F8FAFC]`}
        >
            <div
                className={`${LANDING_CONTAINER} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16`}
            >
                <div className="lg:col-span-4">
                    <SectionHeading
                        eyebrow="Questions"
                        title={
                            <>
                                Good to{' '}
                                <em className="font-normal text-[#8B0505]">
                                    know.
                                </em>
                            </>
                        }
                        intro="Short answers about membership, verification and privacy."
                    />
                </div>
                <div className="lg:col-span-8">
                    <div className="divide-y divide-brand-navy/10 overflow-hidden rounded-2xl border border-brand-navy/[0.08] bg-white">
                        {ABOUT_FAQ.map((f) => (
                            <details
                                key={f.q}
                                className="group px-6 py-5 open:bg-[#FAF5F6]"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-brand-navy marker:content-none [&::-webkit-details-marker]:hidden">
                                    {f.q}
                                    <ChevronDown className="h-5 w-5 shrink-0 text-[#8B0505] transition-transform duration-300 group-open:rotate-180" />
                                </summary>
                                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4F5C]">
                                    {f.a}
                                </p>
                            </details>
                        ))}
                    </div>
                    <p className="mt-5 flex items-center gap-2 text-sm text-[#4A4F5C]">
                        <Users className="h-4 w-4 text-[#8B0505]" /> Still
                        unsure?{' '}
                        <a
                            href="/contact"
                            className="font-semibold text-[#8B0505] underline-offset-4 hover:underline"
                        >
                            Contact the Secretariat
                        </a>
                    </p>
                </div>
            </div>
        </section>
    );
}
