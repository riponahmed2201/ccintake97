import { Head } from '@inertiajs/react';
import { LandingAbout } from '@/components/landing/LandingAbout';
import { LandingColleges } from '@/components/landing/LandingColleges';
import { LandingCommittee } from '@/components/landing/LandingCommittee';
import { LandingContact } from '@/components/landing/LandingContact';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingTimeline } from '@/components/landing/LandingTimeline';
import { LandingWelfare } from '@/components/landing/LandingWelfare';
import type { StoryPhotoItem, WelcomeProps } from '@/components/landing/types';
import {
    AboutFaq,
    type FaqItem,
    AboutHowToJoin,
    AboutStoryAside,
    AboutWhatWeDo,
} from '@/components/marketing/about-sections';
import { MarketingCtaBand } from '@/components/marketing/marketing-cta-band';
import { MarketingPageHero } from '@/components/marketing/marketing-page-hero';
import PublicSiteHeader from '@/components/public-site-header';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';
import { useSiteContact } from '@/hooks/use-site-contact';
import { useLandingPage } from '@/hooks/use-landing-page';
import { assetUrl } from '@/lib/utils';

type MarketingPage = 'about' | 'colleges' | 'committee' | 'welfare' | 'contact';

const PAGE_META: Record<
    MarketingPage,
    { title: string; nav: string; path: string; description: string }
> = {
    about: {
        title: 'About',
        nav: 'About',
        path: '/about',
        description:
            'ccIntake97 is the association of cadets who entered ten cadet colleges in 1997: a verified directory, welfare support, and a reunion in the works.',
    },
    colleges: {
        title: 'Colleges',
        nav: 'Colleges',
        path: '/colleges',
        description:
            'The ten cadet colleges of the 1997 intake, each with an equal voice in the Central Secretariat.',
    },
    committee: {
        title: 'Committee',
        nav: 'Committee',
        path: '/committee',
        description:
            'The executive committee of the ccIntake97 alumni association.',
    },
    welfare: {
        title: 'Welfare',
        nav: 'Welfare',
        path: '/welfare',
        description:
            'Medical lifelines, education support and relief for batchmates and their families.',
    },
    contact: {
        title: 'Contact',
        nav: 'Contact',
        path: '/contact',
        description:
            'Write to the ccIntake97 Secretariat about membership, the reunion, or your college chapter.',
    },
};

/** Escapes `<` so structured data can never close the script tag early. */
const jsonLd = (data: unknown) => ({
    __html: JSON.stringify(data).replace(/</g, '\\u003c'),
});

type Props = {
    page: MarketingPage;
    colleges?: WelcomeProps['colleges'];
    committee?: WelcomeProps['committee'];
    storyPhotos?: StoryPhotoItem[];
    faq?: FaqItem[];
};

export default function Marketing({
    page,
    colleges = [],
    committee = null,
    storyPhotos,
    faq = [],
}: Props) {
    const meta = PAGE_META[page];
    const landing = useLandingPage(colleges);
    const site = useSiteContact();
    const base =
        (import.meta.env.VITE_APP_URL as string | undefined)?.replace(
            /\/$/,
            '',
        ) ?? '';
    const url = `${base}${meta.path}`;
    const ogImage = assetUrl('/images/campus/hero-rcc-sunset.jpg');

    return (
        <SignupDialogProvider>
            <Head title={meta.title}>
                <meta
                    head-key="description"
                    name="description"
                    content={meta.description}
                />
                <meta head-key="og:type" property="og:type" content="website" />
                <meta
                    head-key="og:title"
                    property="og:title"
                    content={meta.title}
                />
                <meta
                    head-key="og:description"
                    property="og:description"
                    content={meta.description}
                />
                <meta head-key="og:url" property="og:url" content={url} />
                <meta
                    head-key="og:image"
                    property="og:image"
                    content={ogImage}
                />
                <meta
                    head-key="twitter:card"
                    name="twitter:card"
                    content="summary_large_image"
                />
                <link head-key="canonical" rel="canonical" href={url} />
                {page === 'about' && (
                    <script
                        head-key="ld-organization"
                        type="application/ld+json"
                        dangerouslySetInnerHTML={jsonLd({
                            '@context': 'https://schema.org',
                            '@type': 'Organization',
                            name: 'ccIntake97 — Cadet College Alumni Association',
                            alternateName: 'ccIntake97',
                            url: base || undefined,
                            logo: assetUrl(
                                '/images/logos/97-intake/97-intake-logo.png',
                            ),
                            slogan: 'Friends Forever',
                            email: site.email,
                            telephone:
                                site.phones.length > 1
                                    ? site.phones
                                    : site.phone,
                            address: site.address
                                ? {
                                      '@type': 'PostalAddress',
                                      streetAddress: site.address,
                                      addressCountry: 'BD',
                                  }
                                : undefined,
                        })}
                    />
                )}
                {page === 'about' && faq.length > 0 && (
                    <script
                        head-key="ld-faq"
                        type="application/ld+json"
                        dangerouslySetInnerHTML={jsonLd({
                            '@context': 'https://schema.org',
                            '@type': 'FAQPage',
                            mainEntity: faq.map((f) => ({
                                '@type': 'Question',
                                name: f.q,
                                acceptedAnswer: {
                                    '@type': 'Answer',
                                    text: f.a,
                                },
                            })),
                        })}
                    />
                )}
                {page === 'about' && (
                    <script
                        head-key="ld-breadcrumb"
                        type="application/ld+json"
                        dangerouslySetInnerHTML={jsonLd({
                            '@context': 'https://schema.org',
                            '@type': 'BreadcrumbList',
                            itemListElement: [
                                {
                                    '@type': 'ListItem',
                                    position: 1,
                                    name: 'Home',
                                    item: base ? `${base}/` : '/',
                                },
                                {
                                    '@type': 'ListItem',
                                    position: 2,
                                    name: 'About',
                                    item: url,
                                },
                            ],
                        })}
                    />
                )}
            </Head>
            <div className="min-h-screen bg-white font-sans text-brand-navy antialiased selection:bg-brand-gold selection:text-white">
                <PublicSiteHeader active={meta.nav} surface="white" />
                <main id="main-content">
                    {page === 'about' && (
                        <>
                            <MarketingPageHero
                                image={assetUrl(
                                    '/images/campus/cadets-in-class.jpg',
                                )}
                                eyebrow="Our story"
                                breadcrumb="About"
                                imageStrength={55}
                                title={
                                    <>
                                        Bound by a{' '}
                                        <em className="font-normal text-[#FFC27D] italic">
                                            shared
                                        </em>{' '}
                                        beginning
                                    </>
                                }
                                intro="One cohort, ten colleges, and the association that keeps them together."
                            />
                            <LandingAbout
                                omitHeading
                                aside={<AboutStoryAside />}
                                collegeOrder={landing.mergedColleges.map(
                                    (c) => c.short_name,
                                )}
                                storyPhotos={storyPhotos}
                                collegeCovers={Object.fromEntries(
                                    landing.mergedColleges.map((c) => [
                                        c.short_name,
                                        c.cover_url,
                                    ]),
                                )}
                                className="relative z-10 -mt-12 !scroll-mt-0 !pt-8 !pb-14 shadow-[0_32px_64px_-40px_rgba(9,19,36,0.22)] ring-1 ring-[#091324]/[0.07] sm:-mt-16 sm:!pt-10 sm:!pb-16 lg:mx-auto lg:max-w-[calc(1440px-5rem)] lg:rounded-[1.75rem] xl:max-w-[calc(1440px-5rem)]"
                            />
                            <AboutWhatWeDo />
                            <LandingTimeline className="bg-[#F8FAFC]" />
                            <AboutHowToJoin />
                            <AboutFaq items={faq} />
                            <MarketingCtaBand
                                title="Explore the batch"
                                description="Browse colleges, meet verified batchmates in the directory, or start your membership application."
                                links={[
                                    {
                                        href: '/colleges',
                                        label: 'Ten cadet colleges',
                                    },
                                    {
                                        href: '/directory',
                                        label: 'Member directory (login)',
                                    },
                                    {
                                        href: '/contact',
                                        label: 'Contact the Secretariat',
                                    },
                                ]}
                            />
                        </>
                    )}
                    {page === 'colleges' && (
                        <>
                            <MarketingPageHero
                                image={assetUrl('/images/campus/hero-fcc.jpg')}
                                eyebrow="Constituent network"
                                breadcrumb="Colleges"
                                imageStrength={55}
                                title={
                                    <span className="lg:whitespace-nowrap">
                                        Ten Cadet Colleges
                                        <em className="block font-normal text-[#FFC27D] italic">
                                            Equal voice
                                        </em>
                                    </span>
                                }
                                intro="Every constituent cadet college from the 1997 intake holds an equal seat and sovereign parity in the Central Secretariat."
                            />
                            <LandingColleges
                                omitHeading
                                className="relative z-10 -mt-12 !scroll-mt-0 !bg-white !pt-8 !pb-16 shadow-[0_32px_64px_-40px_rgba(9,19,36,0.22)] ring-1 ring-[#091324]/[0.07] sm:-mt-16 sm:!pt-10 sm:!pb-20 lg:mx-auto lg:max-w-[calc(1440px-5rem)] lg:rounded-[1.75rem] xl:max-w-[calc(1440px-5rem)]"
                                activeCollege={landing.activeCollege}
                                filteredColleges={landing.filteredColleges}
                                featureRef={landing.featureRef}
                                selectCollege={landing.selectCollege}
                                stepCollege={landing.stepCollege}
                            />
                            <div className="mt-16" />
                            <MarketingCtaBand
                                title="Connect with your college chapter"
                                description="Search verified batchmates by college and house, or submit your 1997 intake roll for verification."
                                links={[
                                    {
                                        href: '/directory',
                                        label: 'Member directory (login)',
                                    },
                                    {
                                        href: '/committee',
                                        label: 'Executive committee',
                                    },
                                    { href: '/about', label: 'Our story' },
                                ]}
                            />
                        </>
                    )}
                    {page === 'committee' && (
                        <>
                            <MarketingPageHero
                                image={assetUrl('/images/campus/hero-mcc.jpg')}
                                eyebrow="Secretariat stewardship"
                                title={
                                    <>
                                        Led by{' '}
                                        <em className="font-normal text-[#FFC27D] italic">
                                            batchmates
                                        </em>
                                    </>
                                }
                                intro="The Central Executive Committee — elected from every college chapter to serve the whole intake with zero hierarchy."
                                stats={[
                                    { value: '10', label: 'Colleges' },
                                    { value: '2-Yr', label: 'Term' },
                                    { value: '5', label: 'Officers' },
                                    { value: '1997', label: 'Intake' },
                                ]}
                            />
                            <LandingCommittee
                                omitHeading
                                className="relative z-10 -mt-12 !scroll-mt-0 !bg-white !pt-8 !pb-16 shadow-[0_32px_64px_-40px_rgba(9,19,36,0.22)] ring-1 ring-[#091324]/[0.07] sm:-mt-16 sm:!pt-10 sm:!pb-20 lg:mx-auto lg:max-w-[calc(1440px-5rem)] lg:rounded-[1.75rem] xl:max-w-[calc(1440px-5rem)]"
                                committee={committee}
                                mergedColleges={landing.mergedColleges}
                            />
                            <div className="mt-16" />
                            <MarketingCtaBand
                                title="Participate in association governance"
                                description="Verify your 1997 intake roll to vote in executive elections, join regional chapters, or contact the Secretariat."
                                links={[
                                    {
                                        href: '/directory',
                                        label: 'Member directory (login)',
                                    },
                                    {
                                        href: '/colleges',
                                        label: 'Ten cadet colleges',
                                    },
                                    {
                                        href: '/contact',
                                        label: 'Contact secretariat',
                                    },
                                ]}
                            />
                        </>
                    )}
                    {page === 'welfare' && (
                        <>
                            <MarketingPageHero
                                image={assetUrl(
                                    '/images/campus/aerial-mcc.jpg',
                                )}
                                eyebrow="The Sacred Covenant"
                                title={
                                    <>
                                        We leave{' '}
                                        <em className="font-normal text-[#FFC27D] italic">
                                            no comrade
                                        </em>{' '}
                                        behind
                                    </>
                                }
                                intro="Medical lifelines, protected futures for the children of fallen batchmates, and privileges shared among our own."
                                stats={[
                                    { value: '4', label: 'Pillars' },
                                    { value: '10', label: 'Colleges' },
                                    { value: '1997', label: 'Intake' },
                                ]}
                            />
                            <LandingWelfare
                                omitHeading
                                className="relative z-10 -mt-12 shadow-[0_32px_64px_-40px_rgba(9,19,36,0.22)] ring-1 ring-[#091324]/[0.07] sm:-mt-16 lg:mx-auto lg:max-w-[calc(1440px-5rem)] lg:rounded-[1.75rem] xl:max-w-[calc(1440px-5rem)]"
                            />
                            <div className="mt-16" />
                            <MarketingCtaBand
                                title="Support the ccIntake97 Welfare Trust"
                                description="Contact the Secretariat to contribute to the endowment, nominate a batchmate in urgent need, or extend an alumni enterprise privilege."
                                links={[
                                    {
                                        href: '/contact',
                                        label: 'Contact secretariat',
                                    },
                                    {
                                        href: '/committee',
                                        label: 'Trustees & council',
                                    },
                                    {
                                        href: '/directory',
                                        label: 'Member directory (login)',
                                    },
                                ]}
                            />
                        </>
                    )}
                    {page === 'contact' && (
                        <>
                            <MarketingPageHero
                                image={assetUrl('/images/campus/hero-scc.jpg')}
                                eyebrow="Central Secretariat"
                                breadcrumb="Contact"
                                imageStrength={55}
                                title={
                                    <>
                                        Write to the{' '}
                                        <em className="font-normal text-[#FFC27D] italic">
                                            Secretariat
                                        </em>
                                    </>
                                }
                                intro="For membership verification, reunion plans, welfare endowments, or regional chapter affiliations."
                            />
                            <LandingContact
                                omitHeading
                                className="relative z-10 -mt-12 !scroll-mt-0 !pt-10 !pb-16 shadow-[0_32px_64px_-40px_rgba(9,19,36,0.22)] ring-1 ring-[#091324]/[0.07] sm:-mt-16 sm:!pt-12 sm:!pb-20 lg:mx-auto lg:max-w-[calc(1440px-5rem)] lg:rounded-[1.75rem] xl:max-w-[calc(1440px-5rem)]"
                                contactSubmitted={landing.contactSubmitted}
                                setContactSubmitted={
                                    landing.setContactSubmitted
                                }
                                contactErrors={landing.contactErrors}
                                contactSending={landing.contactSending}
                                contactForm={landing.contactForm}
                                setContactForm={landing.setContactForm}
                                handleContactSubmit={
                                    landing.handleContactSubmit
                                }
                            />
                            <div className="mt-16" />
                            <MarketingCtaBand
                                title="Ready to verify your batch roll?"
                                description="Apply for verified membership in the 1997 intake network or browse our constituent cadet colleges."
                                links={[
                                    {
                                        href: '/directory',
                                        label: 'Member directory (login)',
                                    },
                                    {
                                        href: '/colleges',
                                        label: 'Ten cadet colleges',
                                    },
                                    { href: '/about', label: 'Our story' },
                                ]}
                            />
                        </>
                    )}
                </main>
                <LandingFooter />
            </div>
        </SignupDialogProvider>
    );
}
