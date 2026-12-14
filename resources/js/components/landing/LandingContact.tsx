import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Facebook,
    Linkedin,
    Loader2,
    Mail,
    MapPin,
    Phone,
    Share2,
    Youtube,
} from 'lucide-react';
import {
    LANDING_CONTAINER,
    LANDING_GRID_GAP,
    LANDING_SECTION,
} from '@/components/landing/layout';
import { Reveal } from '@/components/landing/primitives';
import { CONTACT_LABEL_CLASS } from '@/hooks/use-landing-page';
import { telHref, useSiteContact } from '@/hooks/use-site-contact';
import type { Dispatch, FormEvent, SetStateAction } from 'react';

const CONTACT_TOPICS = [
    'Membership verification',
    'My college chapter',
    'Reunion',
    'Welfare & support',
    'Correct my details',
    'Something else',
];

type ContactForm = {
    name: string;
    email: string;
    subject: string;
    message: string;
    website: string;
};

function FieldError({ message }: { message?: string }) {
    if (!message) return null;

    return (
        <p role="alert" className="mt-1.5 text-sm font-medium text-[#B91C1C]">
            {message}
        </p>
    );
}

export function LandingContact({
    contactSubmitted,
    setContactSubmitted,
    contactErrors = {},
    contactSending = false,
    contactForm,
    setContactForm,
    handleContactSubmit,
    omitHeading = false,
    className = '',
}: {
    contactSubmitted: boolean;
    setContactSubmitted?: (value: boolean) => void;
    contactErrors?: Record<string, string>;
    contactSending?: boolean;
    contactForm: ContactForm;
    setContactForm: Dispatch<SetStateAction<ContactForm>>;
    handleContactSubmit: (e: FormEvent) => void;
    omitHeading?: boolean;
    className?: string;
}) {
    const site = useSiteContact();
    // Social links are edited in Admin → Landing Sections → Footer & Social; the card hides when none are set.
    const { siteFooter } = usePage().props as unknown as {
        siteFooter?: {
            facebook_url?: string | null;
            linkedin_url?: string | null;
            youtube_url?: string | null;
        };
    };
    const socials = [
        { href: siteFooter?.facebook_url, label: 'Facebook', Icon: Facebook },
        { href: siteFooter?.linkedin_url, label: 'LinkedIn', Icon: Linkedin },
        { href: siteFooter?.youtube_url, label: 'YouTube', Icon: Youtube },
    ].filter((x): x is typeof x & { href: string } => !!x.href);
    const labelCls = `${CONTACT_LABEL_CLASS} mb-2 font-semibold text-[#091324]/70`;
    const fieldBase =
        'w-full rounded-xl border border-[#091324]/12 bg-[#F8FAFC] text-base text-[#091324] transition-all placeholder:text-[#091324]/35 hover:border-[#5E0A0A]/25 focus:border-[#5E0A0A] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#5E0A0A]/12';
    const inputCls = `${fieldBase} h-12 px-4`;
    const textareaCls = `${fieldBase} min-h-[136px] resize-y px-4 py-3.5 leading-relaxed`;

    const channels = [
        ...(site.address
            ? [
                  {
                      icon: MapPin,
                      k: 'Address',
                      v: <span className="text-[#4A4F5C]">{site.address}</span>,
                  },
              ]
            : []),
        {
            icon: Mail,
            k: 'Email',
            v: (
                <a
                    href={`mailto:${site.email}`}
                    className="font-medium text-[#5E0A0A] underline decoration-[#5E0A0A]/35 underline-offset-4 transition-colors hover:text-[#A30B0B] hover:decoration-[#A30B0B]"
                >
                    {site.email}
                </a>
            ),
        },
        {
            icon: Phone,
            k: 'Helpline',
            v: (
                <>
                    {site.phones.map((n) => (
                        <a
                            key={n}
                            href={telHref(n)}
                            className="block font-medium text-[#091324] transition-colors hover:text-[#8B0505]"
                        >
                            {n}
                        </a>
                    ))}
                    {site.hours && (
                        <span className="mt-1 block text-sm text-[#4A4F5C]">
                            {site.hours}
                        </span>
                    )}
                </>
            ),
        },
        ...(socials.length > 0
            ? [
                  {
                      icon: Share2,
                      k: 'Follow us',
                      v: (
                          <span className="flex flex-wrap gap-x-5 gap-y-1.5">
                              {socials.map(({ href, label, Icon }) => (
                                  <a
                                      key={label}
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 font-medium text-[#091324] transition-colors hover:text-[#8B0505]"
                                  >
                                      <Icon className="h-4 w-4" />
                                      {label}
                                  </a>
                              ))}
                          </span>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <section
            id={omitHeading ? undefined : 'contact'}
            className={`border-t border-[#5E0A0A]/[0.06] bg-[#FAF5F6] ${LANDING_SECTION} ${className}`.trim()}
        >
            <div className={LANDING_CONTAINER}>
                <div
                    className={`grid grid-cols-1 items-start lg:grid-cols-12 ${LANDING_GRID_GAP}`}
                >
                    <div className="lg:col-span-5">
                        {omitHeading ? (
                            <Reveal>
                                <div className="inline-flex items-center gap-3">
                                    <span className="h-px w-7 bg-[#5E0A0A]" />
                                    <p className="text-xs font-semibold tracking-[0.26em] text-[#8B0505] uppercase">
                                        Secretariat Coordinates
                                    </p>
                                </div>
                                <h2 className="mt-4 font-serif text-3xl font-medium text-[#091324] sm:text-4xl">
                                    Direct{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        channels.
                                    </em>
                                </h2>
                                <p className="mt-3 max-w-md text-base leading-relaxed text-[#4A4F5C]">
                                    Write to the Secretariat, or call us on the
                                    helpline.
                                </p>
                            </Reveal>
                        ) : (
                            <Reveal>
                                <div className="inline-flex items-center gap-3">
                                    <span className="h-px w-7 bg-[#5E0A0A]" />
                                    <p className="text-xs font-semibold tracking-[0.26em] text-[#8B0505] uppercase">
                                        Central Secretariat
                                    </p>
                                </div>
                                <h2 className="mt-4 font-serif text-4xl leading-[1.04] font-medium text-[#091324] sm:text-5xl lg:text-[3.35rem]">
                                    Write to the{' '}
                                    <em className="font-normal text-[#8B0505] italic">
                                        Secretariat.
                                    </em>
                                </h2>
                                <p className="mt-5 max-w-md text-base leading-relaxed text-[#4A4F5C]">
                                    For membership verification, reunion
                                    reservations, endowments or chapter
                                    affiliations.
                                </p>
                            </Reveal>
                        )}

                        <Reveal delay={100}>
                            <dl className="mt-8 space-y-3.5">
                                {channels.map((d) => (
                                    <div
                                        key={d.k}
                                        className="flex items-start gap-4 rounded-2xl border border-[#5E0A0A]/[0.08] bg-white p-4 shadow-[0_8px_24px_-18px_rgba(94,10,10,0.18)] transition-colors hover:border-[#5E0A0A]/25"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5E0A0A] text-[#FFC27D] shadow-sm">
                                            <d.icon
                                                className="h-4.5 w-4.5"
                                                strokeWidth={1.7}
                                            />
                                        </span>
                                        <div className="min-w-0 pt-0.5">
                                            <dt className="text-xs font-semibold tracking-[0.2em] text-[#8B0505] uppercase">
                                                {d.k}
                                            </dt>
                                            <dd className="mt-1 text-base leading-relaxed text-[#091324]">
                                                {d.v}
                                            </dd>
                                        </div>
                                    </div>
                                ))}
                            </dl>
                            <div className="mt-8 rounded-2xl border border-[#5E0A0A]/[0.08] bg-white/70 p-5">
                                <p className="text-xs font-semibold tracking-[0.2em] text-[#8B0505] uppercase">
                                    What would you like to write about?
                                </p>
                                <p className="mt-1.5 text-sm text-[#4A4F5C]">
                                    Pick a topic and we will start the message
                                    for you.
                                </p>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {CONTACT_TOPICS.map((topic) => {
                                        const active =
                                            contactForm.subject === topic;
                                        return (
                                            <button
                                                key={topic}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => {
                                                    setContactForm((f) => ({
                                                        ...f,
                                                        subject: topic,
                                                    }));
                                                    document
                                                        .getElementById(
                                                            'contact-message',
                                                        )
                                                        ?.focus({
                                                            preventScroll:
                                                                window.innerWidth >=
                                                                1024,
                                                        });
                                                }}
                                                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                                                    active
                                                        ? 'border-[#8B0505] bg-[#8B0505] text-white'
                                                        : 'border-[#091324]/15 bg-white text-[#091324]/80 hover:border-[#8B0505]/50 hover:text-[#8B0505]'
                                                }`}
                                            >
                                                {topic}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <p className="mt-5 text-sm leading-relaxed text-[#4A4F5C]">
                                Questions about joining, verification or privacy
                                are answered in our{' '}
                                <Link
                                    href="/about#faq"
                                    className="font-semibold text-[#8B0505] underline-offset-4 hover:underline"
                                >
                                    FAQ
                                </Link>
                                .
                            </p>
                        </Reveal>
                    </div>

                    <div className="lg:col-span-7">
                        <Reveal delay={100}>
                            <div className="overflow-hidden rounded-3xl border border-[#5E0A0A]/12 bg-white shadow-[0_24px_60px_-24px_rgba(94,10,10,0.18)]">
                                <div className="h-1.5 bg-gradient-to-r from-[#A30B0B] via-[#5E0A0A] to-[#8B0505]" />
                                <div className="p-7 sm:p-10">
                                    {contactSubmitted ? (
                                        <div
                                            role="status"
                                            className="flex min-h-[380px] flex-col items-center justify-center text-center"
                                        >
                                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5E0A0A]/10 ring-1 ring-[#5E0A0A]/25">
                                                <Check className="h-7 w-7 text-[#5E0A0A]" />
                                            </span>
                                            <h3 className="mt-6 font-serif text-3xl font-medium text-[#091324]">
                                                Message received.
                                            </h3>
                                            <p className="mt-3 max-w-sm text-base leading-relaxed text-[#4A4F5C]">
                                                Your note has reached the
                                                Central Secretariat. We will get
                                                back to you as soon as we can.
                                            </p>
                                            {setContactSubmitted && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setContactSubmitted(
                                                            false,
                                                        )
                                                    }
                                                    className="mt-6 cursor-pointer text-sm font-semibold text-[#8B0505] underline-offset-4 hover:underline"
                                                >
                                                    Send another message
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={handleContactSubmit}
                                            className="relative space-y-5"
                                        >
                                            <div className="border-b border-[#091324]/10 pb-5">
                                                <h3 className="font-serif text-3xl font-medium text-[#091324]">
                                                    Send a message
                                                </h3>
                                                <p className="mt-1.5 text-sm text-[#4A4F5C]">
                                                    Tell us how we can help and
                                                    we will reply by email.
                                                </p>
                                            </div>
                                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                                <label className="block">
                                                    <span className={labelCls}>
                                                        Full name{' '}
                                                        <span className="text-[#8B0505]">
                                                            *
                                                        </span>
                                                    </span>
                                                    <input
                                                        required
                                                        type="text"
                                                        value={contactForm.name}
                                                        onChange={(e) =>
                                                            setContactForm({
                                                                ...contactForm,
                                                                name: e.target
                                                                    .value,
                                                            })
                                                        }
                                                        placeholder="Your full name"
                                                        maxLength={120}
                                                        autoComplete="name"
                                                        aria-invalid={
                                                            !!contactErrors.name
                                                        }
                                                        className={inputCls}
                                                    />
                                                    <FieldError
                                                        message={
                                                            contactErrors.name
                                                        }
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className={labelCls}>
                                                        Email address{' '}
                                                        <span className="text-[#8B0505]">
                                                            *
                                                        </span>
                                                    </span>
                                                    <input
                                                        required
                                                        type="email"
                                                        value={
                                                            contactForm.email
                                                        }
                                                        onChange={(e) =>
                                                            setContactForm({
                                                                ...contactForm,
                                                                email: e.target
                                                                    .value,
                                                            })
                                                        }
                                                        placeholder="you@domain.com"
                                                        maxLength={255}
                                                        autoComplete="email"
                                                        aria-invalid={
                                                            !!contactErrors.email
                                                        }
                                                        className={inputCls}
                                                    />
                                                    <FieldError
                                                        message={
                                                            contactErrors.email
                                                        }
                                                    />
                                                </label>
                                            </div>
                                            <label className="block">
                                                <span className={labelCls}>
                                                    Subject{' '}
                                                    <span className="text-[#8B0505]">
                                                        *
                                                    </span>
                                                </span>
                                                <input
                                                    required
                                                    type="text"
                                                    value={contactForm.subject}
                                                    onChange={(e) =>
                                                        setContactForm({
                                                            ...contactForm,
                                                            subject:
                                                                e.target.value,
                                                        })
                                                    }
                                                    placeholder="e.g. Membership verification"
                                                    maxLength={255}
                                                    aria-invalid={
                                                        !!contactErrors.subject
                                                    }
                                                    className={inputCls}
                                                />
                                                <FieldError
                                                    message={
                                                        contactErrors.subject
                                                    }
                                                />
                                            </label>
                                            <label className="block">
                                                <span className={labelCls}>
                                                    Message{' '}
                                                    <span className="text-[#8B0505]">
                                                        *
                                                    </span>
                                                </span>
                                                <textarea
                                                    id="contact-message"
                                                    required
                                                    rows={4}
                                                    value={contactForm.message}
                                                    onChange={(e) =>
                                                        setContactForm({
                                                            ...contactForm,
                                                            message:
                                                                e.target.value,
                                                        })
                                                    }
                                                    placeholder="How can the Secretariat help you?"
                                                    maxLength={5000}
                                                    aria-invalid={
                                                        !!contactErrors.message
                                                    }
                                                    className={textareaCls}
                                                />
                                                <div className="mt-1.5 flex items-start justify-between gap-3">
                                                    <FieldError
                                                        message={
                                                            contactErrors.message
                                                        }
                                                    />
                                                    <span className="ml-auto text-xs text-[#4A4F5C] tabular-nums">
                                                        {
                                                            contactForm.message
                                                                .length
                                                        }{' '}
                                                        / 5000
                                                    </span>
                                                </div>
                                            </label>
                                            {/* Honeypot: hidden from people, tempting to bots. */}
                                            <div
                                                className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
                                                aria-hidden="true"
                                            >
                                                <label>
                                                    Website
                                                    <input
                                                        type="text"
                                                        tabIndex={-1}
                                                        autoComplete="off"
                                                        value={
                                                            contactForm.website
                                                        }
                                                        onChange={(e) =>
                                                            setContactForm({
                                                                ...contactForm,
                                                                website:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </label>
                                            </div>
                                            <div className="pt-2">
                                                <button
                                                    type="submit"
                                                    disabled={contactSending}
                                                    className="group inline-flex cursor-pointer items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#A30B0B] via-[#5E0A0A] to-[#8B0505] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(94,10,10,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                                                >
                                                    <span>
                                                        {contactSending
                                                            ? 'Sending…'
                                                            : 'Send message'}
                                                    </span>
                                                    {contactSending ? (
                                                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                                                    ) : (
                                                        <ArrowRight className="h-4 w-4 text-white transition-transform duration-300 group-hover:translate-x-1" />
                                                    )}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}
