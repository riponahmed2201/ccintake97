import { Head } from '@inertiajs/react';
import { BadgeCheck, ShieldCheck, UserRound } from 'lucide-react';
import { AlumniSignupForm } from '@/components/auth/alumni-signup-form';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { BrandRibbon } from '@/components/landing/primitives';
import PublicSiteHeader from '@/components/public-site-header';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';
import { assetUrl } from '@/lib/utils';

const STEPS = [
    {
        icon: UserRound,
        title: 'Create your account',
        text: 'Name, email and a password. That is all for now.',
    },
    {
        icon: BadgeCheck,
        title: 'Complete your profile',
        text: 'College, cadet number and contact details after you sign in.',
    },
    {
        icon: ShieldCheck,
        title: 'Get verified',
        text: 'A college batch representative confirms you are on the roll.',
    },
];

export default function RegisterAlumni() {
    return (
        <SignupDialogProvider>
            <Head title="Apply for membership" />

            <div className="flex min-h-svh flex-col bg-[#07111F] text-[#0B1220]">
                <PublicSiteHeader surface="white" />

                <div className="relative flex-1">
                    <img
                        src={assetUrl('/images/auth-bg.svg')}
                        alt=""
                        aria-hidden
                        className="pointer-events-none absolute inset-0 size-full object-cover"
                    />

                    <main className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-10 sm:px-8 sm:py-16">
                        <p className="mb-2 text-xs font-semibold tracking-[0.22em] text-[#FFC27D] uppercase">
                            Class of 1997
                        </p>
                        <h1 className="mb-2 max-w-md text-center font-serif text-[26px] leading-tight text-white sm:text-3xl">
                            Take your place
                            <span className="block text-[#FFC27D]">
                                on the roll.
                            </span>
                        </h1>
                        <p className="mb-7 max-w-md text-center text-[14.5px] text-white/65">
                            For cadets who entered one of the ten cadet colleges
                            in 1997.
                        </p>

                        <div className="w-full max-w-[460px] overflow-hidden rounded-3xl bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/20">
                            <BrandRibbon />
                            <div className="px-7 py-8 sm:px-9 sm:py-10">
                                <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
                                    Create your account
                                </h2>
                                <p className="mt-1.5 text-[15px] text-[#4A4F5C]">
                                    Name, email and password. College details
                                    come next.
                                </p>
                                <div className="mt-7 border-t border-[#0B1220]/[0.06] pt-7">
                                    <AlumniSignupForm />
                                </div>
                            </div>
                        </div>

                        <ol className="mt-10 grid w-full gap-3 sm:grid-cols-3">
                            {STEPS.map((step, i) => (
                                <li
                                    key={step.title}
                                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-[#F7F3EA] backdrop-blur-sm"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC27D]/15 text-[#FFC27D]">
                                        <step.icon className="h-5 w-5" />
                                    </span>
                                    <span>
                                        <span className="block text-[11px] font-semibold tracking-[0.16em] text-[#FFC27D] uppercase">
                                            Step {i + 1}
                                        </span>
                                        <span className="block text-[15px] font-semibold">
                                            {step.title}
                                        </span>
                                        <span className="mt-0.5 block text-[13px] leading-snug text-[#F7F3EA]/60">
                                            {step.text}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </main>
                </div>

                <LandingFooter />
            </div>
        </SignupDialogProvider>
    );
}
