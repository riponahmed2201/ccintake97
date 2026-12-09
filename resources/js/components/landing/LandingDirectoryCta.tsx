import { Link, usePage } from '@inertiajs/react';
import { Building2, MapPin, Search, ShieldCheck } from 'lucide-react';
import { PrimaryCta } from '@/components/landing/cta';
import { LANDING_CONTAINER } from '@/components/landing/layout';
import { Reveal } from '@/components/landing/primitives';

const WAYS = [
    { icon: Building2, text: 'By college, house and cadet number' },
    { icon: MapPin, text: 'By city and country, wherever they are now' },
    {
        icon: ShieldCheck,
        text: 'Verified batchmates only, with privacy respected',
    },
];

/** Invitation to the members' directory. The directory itself needs a sign-in. */
export function LandingDirectoryCta() {
    const signedIn = !!(usePage().props as { auth?: { user?: unknown } }).auth
        ?.user;

    return (
        <section className="bg-white py-16 sm:py-20">
            <div className={LANDING_CONTAINER}>
                <Reveal>
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1B33] via-[#07111F] to-[#1A0707] px-6 py-10 text-white shadow-[0_30px_70px_-40px_rgba(7,17,31,0.7)] sm:px-10 sm:py-12 lg:px-14">
                        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[#F7941D]/20 blur-3xl" />
                        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
                            <div>
                                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#FFC27D]/15 text-[#FFC27D]">
                                    <Search className="size-5" />
                                </span>
                                <h2 className="mt-5 font-serif text-3xl leading-tight font-medium sm:text-4xl">
                                    Looking for a batchmate?{' '}
                                    <em className="font-normal text-[#FFC27D] italic">
                                        Find them here.
                                    </em>
                                </h2>
                                <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-white/70">
                                    The member directory brings the 1997 intake
                                    from all ten colleges into one place. It is
                                    open to verified members.
                                </p>
                                <div className="mt-7 flex flex-wrap items-center gap-4">
                                    {signedIn ? (
                                        <PrimaryCta
                                            as="link"
                                            href="/directory"
                                            variant="cream"
                                        >
                                            Open the directory
                                        </PrimaryCta>
                                    ) : (
                                        <>
                                            <PrimaryCta
                                                as="link"
                                                href="/register-alumni"
                                                variant="cream"
                                            >
                                                Apply for membership
                                            </PrimaryCta>
                                            <Link
                                                href="/login"
                                                className="text-sm font-semibold text-[#FFC27D] underline-offset-4 hover:underline"
                                            >
                                                Already a member? Sign in
                                            </Link>
                                        </>
                                    )}
                                </div>
                            </div>
                            <ul className="space-y-3">
                                {WAYS.map((w) => (
                                    <li
                                        key={w.text}
                                        className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-4 backdrop-blur-sm"
                                    >
                                        <w.icon className="size-5 shrink-0 text-[#FFC27D]" />
                                        <span className="text-[14.5px] text-white/85">
                                            {w.text}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
