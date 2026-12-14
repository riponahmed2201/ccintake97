import SiteHeader from '@/components/site-header';
import { SCROLL_SPY_SECTIONS } from '@/components/landing/nav-links';
import { useScrollSpy } from '@/hooks/use-scroll-spy';
import { useLandingPage } from '@/hooks/use-landing-page';
import type { WelcomeProps } from '@/components/landing/types';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingAbout } from '@/components/landing/LandingAbout';
import { LandingColleges } from '@/components/landing/LandingColleges';
import { LandingTimeline } from '@/components/landing/LandingTimeline';
import { LandingDirectoryCta } from '@/components/landing/LandingDirectoryCta';
import { LandingCampusLife } from '@/components/landing/LandingCampusLife';
import { LandingSectors } from '@/components/landing/LandingSectors';
import { LandingEvents } from '@/components/landing/LandingEvents';
import { LandingCommittee } from '@/components/landing/LandingCommittee';
import { LandingReunion } from '@/components/landing/LandingReunion';
import { LandingWelfare } from '@/components/landing/LandingWelfare';
import { LandingNews } from '@/components/landing/LandingNews';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';

export function LandingPage({
    colleges,
    events,
    articles,
    businesses = [],
    metrics,
    committee,
    cms,
}: WelcomeProps) {
    const landing = useLandingPage(colleges);
    const activeNav = useScrollSpy(SCROLL_SPY_SECTIONS);

    return (
        <SignupDialogProvider>
            <div className="min-h-screen bg-white font-sans text-brand-navy antialiased selection:bg-brand-gold selection:text-white">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:m-4 focus:rounded-full focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-brand-cream-text"
                >
                    Skip to main content
                </a>
                <SiteHeader
                    variant="solid"
                    surface="white"
                    activeNav={activeNav}
                    scrolled={landing.scrolled}
                    mobileMenuOpen={landing.mobileMenuOpen}
                    onMobileMenuOpenChange={landing.setMobileMenuOpen}
                />
                <main id="main-content">
                    <LandingHero
                        metrics={metrics}
                        mergedColleges={landing.mergedColleges}
                        heroSlide={landing.heroSlide}
                        setHeroSlide={landing.setHeroSlide}
                        heroPaused={landing.heroPaused}
                        setHeroPaused={landing.setHeroPaused}
                        cmsSlides={cms?.heroSlides}
                        heroConfig={cms?.heroConfig}
                    />
                    <LandingAbout
                        config={cms?.aboutConfig}
                        collegeOrder={landing.mergedColleges.map(
                            (c) => c.short_name,
                        )}
                        storyPhotos={cms?.storyPhotos}
                        collegeCovers={Object.fromEntries(
                            landing.mergedColleges.map((c) => [
                                c.short_name,
                                c.cover_url,
                            ]),
                        )}
                    />
                    <LandingColleges
                        selectedRegion={landing.selectedRegion}
                        setSelectedRegion={landing.setSelectedRegion}
                        activeCollege={landing.activeCollege}
                        filteredColleges={landing.filteredColleges}
                        featureRef={landing.featureRef}
                        selectCollege={landing.selectCollege}
                        stepCollege={landing.stepCollege}
                    />
                    <LandingTimeline milestones={cms?.milestones} />
                    <LandingCampusLife galleryItems={cms?.galleryItems} />
                    <LandingSectors items={cms?.sectors} />
                    <LandingDirectoryCta />
                    <LandingEvents events={events} />
                    {cms?.visibility?.committee && (
                        <LandingCommittee
                            committee={committee}
                            mergedColleges={landing.mergedColleges}
                        />
                    )}
                    <LandingWelfare items={cms?.welfare} />
                    {cms?.visibility?.reunion && (
                        <LandingReunion config={cms?.reunionConfig} />
                    )}
                    <LandingNews articles={articles} businesses={businesses} />
                </main>
                <LandingFooter />
            </div>
        </SignupDialogProvider>
    );
}
