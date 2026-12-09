import { LandingFooter } from '@/components/landing/LandingFooter';
import PublicSiteHeader from '@/components/public-site-header';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';
import { BrandRibbon } from '@/components/landing/primitives';
import type { AuthLayoutProps } from '@/types';
import { assetUrl } from '@/lib/utils';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <SignupDialogProvider>
            <div className="flex min-h-svh flex-col bg-[#F8FAFC] text-[#0B1220]">
                <PublicSiteHeader surface="white" />
                <div className="relative flex-1">
                    <img
                        src={assetUrl('/images/auth-bg.svg')}
                        alt=""
                        aria-hidden
                        className="pointer-events-none absolute inset-0 size-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(247,148,29,0.18),transparent_55%)]" />
                    <div className="relative flex min-h-[calc(100svh-76px)] items-center justify-center">
                        <main className="relative flex w-full flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-16">
                            <p className="mb-2 text-xs font-semibold tracking-[0.22em] text-[#FFC27D] uppercase">
                                Class of 1997
                            </p>
                            <p className="mb-7 max-w-md text-center font-serif text-[26px] leading-tight text-white sm:text-3xl">
                                Ten Cadet Colleges.
                                <span className="block text-[#FFC27D]">
                                    One verified portal.
                                </span>
                            </p>
                            <div className="w-full max-w-[460px] overflow-hidden rounded-3xl bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/20">
                                <BrandRibbon />
                                <div className="px-7 py-8 sm:px-9 sm:py-10">
                                    <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
                                        {title}
                                    </h1>
                                    {description && (
                                        <p className="mt-1.5 text-[15px] text-[#4A4F5C]">
                                            {description}
                                        </p>
                                    )}
                                    <div className="mt-7 border-t border-[#0B1220]/[0.06] pt-7">
                                        {children}
                                    </div>
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
                <LandingFooter />
            </div>
        </SignupDialogProvider>
    );
}
