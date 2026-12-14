import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from 'react';
import { router } from '@inertiajs/react';
import {
    CADET_COLLEGES_DATA,
    HERO_INTERVAL,
    HERO_SLIDES,
} from '@/components/landing/constants';
import type { MergedCollege, WelcomeProps } from '@/components/landing/types';

export const CONTACT_INPUT_CLASS =
    'w-full border-0 border-b border-[#0B1220]/15 bg-transparent px-0 py-3 text-[15px] text-[#0B1220] placeholder:text-[#0B1220]/35 focus:border-[#8B0505] focus:outline-none focus:ring-0 transition-colors';
export const CONTACT_LABEL_CLASS =
    'block text-[11px] font-medium uppercase tracking-[0.2em] text-[#0B1220]/50';

export function useLandingPage(colleges: WelcomeProps['colleges'] = []) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [selectedRegion, setSelectedRegion] = useState('All');
    const [activeCollegeCode, setActiveCollegeCode] = useState(
        CADET_COLLEGES_DATA[0].short_name,
    );
    const featureRef = useRef<HTMLDivElement>(null);
    const [heroSlide, setHeroSlide] = useState(0);
    const [heroPaused, setHeroPaused] = useState(false);

    const [contactSubmitted, setContactSubmitted] = useState(false);
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
    });
    const [contactErrors, setContactErrors] = useState<Record<string, string>>(
        {},
    );
    const [contactSending, setContactSending] = useState(false);

    useEffect(() => {
        if (
            heroPaused ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const t = window.setTimeout(
            () => setHeroSlide((i) => (i + 1) % HERO_SLIDES.length),
            HERO_INTERVAL,
        );
        return () => window.clearTimeout(t);
    }, [heroSlide, heroPaused]);

    useEffect(() => {
        const onVis = () => setHeroPaused(document.hidden);
        document.addEventListener('visibilitychange', onVis);
        return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const mergedColleges = useMemo((): MergedCollege[] => {
        const merged = CADET_COLLEGES_DATA.map((canonical, canonicalIndex) => {
            const dbMatch = colleges.find(
                (c) =>
                    (c.short_name &&
                        c.short_name.toLowerCase() ===
                            canonical.short_name.toLowerCase()) ||
                    (c.name &&
                        c.name
                            .toLowerCase()
                            .includes(canonical.short_name.toLowerCase())),
            );
            return {
                ...canonical,
                established: dbMatch?.established_year ?? canonical.established,
                location: dbMatch?.location || canonical.location,
                cadets: dbMatch?.cadet_count ?? null,
                houseList: dbMatch?.houses ?? [],
                tagline: dbMatch?.tagline || canonical.tagline,
                houses: dbMatch?.houses?.length
                    ? `${dbMatch.houses.map((h) => h.name).join(', ')} Houses`
                    : canonical.houses,
                association_url: dbMatch?.ex_cadet_association_url || '',
                id: dbMatch?.id ?? canonical.short_name,
                members_count: dbMatch?.members_count ?? 0,
                website: dbMatch?.website || '',
                logo_url: dbMatch?.logo_url ?? null,
                cover_url: dbMatch?.cover_image_url ?? null,
                position: 0,
                // The order chosen in Admin → Cadet Colleges; colleges not in the database keep
                // their built-in place after the ones that are.
                sortKey: dbMatch?.display_order ?? 1000 + canonicalIndex,
            };
        });
        return merged
            .sort((a, b) => a.sortKey - b.sortKey)
            .map(({ sortKey, ...college }, i) => {
                void sortKey;
                return { ...college, position: i + 1 };
            });
    }, [colleges]);

    const filteredColleges = useMemo(() => {
        if (selectedRegion === 'All') return mergedColleges;
        return mergedColleges.filter((c) => c.region === selectedRegion);
    }, [mergedColleges, selectedRegion]);

    const activeCollege =
        filteredColleges.find((c) => c.short_name === activeCollegeCode) ??
        filteredColleges[0];
    const activeIndex = activeCollege
        ? filteredColleges.indexOf(activeCollege)
        : 0;

    useEffect(() => {
        if (
            !filteredColleges.some((c) => c.short_name === activeCollegeCode) &&
            filteredColleges[0]
        ) {
            setActiveCollegeCode(filteredColleges[0].short_name);
        }
    }, [filteredColleges, activeCollegeCode]);

    const selectCollege = useCallback((code: string, scroll = false) => {
        setActiveCollegeCode(code);
        if (scroll && window.innerWidth < 1024) {
            featureRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }
    }, []);

    const stepCollege = useCallback(
        (dir: 1 | -1) => {
            const next =
                filteredColleges[
                    (activeIndex + dir + filteredColleges.length) %
                        filteredColleges.length
                ];
            if (next) setActiveCollegeCode(next.short_name);
        },
        [activeIndex, filteredColleges],
    );

    const handleContactSubmit = useCallback(
        (e: FormEvent) => {
            e.preventDefault();
            if (contactSending) return;
            router.post('/contact', contactForm, {
                preserveScroll: true,
                onStart: () => {
                    setContactSending(true);
                    setContactErrors({});
                },
                onSuccess: () => {
                    setContactSubmitted(true);
                    setContactForm({
                        name: '',
                        email: '',
                        subject: '',
                        message: '',
                        website: '',
                    });
                },
                onError: (errors) => setContactErrors(errors),
                onFinish: () => setContactSending(false),
            });
        },
        [contactForm, contactSending],
    );

    return {
        mobileMenuOpen,
        setMobileMenuOpen,
        scrolled,
        selectedRegion,
        setSelectedRegion,
        activeCollegeCode,
        activeCollege,
        featureRef,
        heroSlide,
        setHeroSlide,
        heroPaused,
        setHeroPaused,
        contactSubmitted,
        setContactSubmitted,
        contactErrors,
        contactSending,
        contactForm,
        setContactForm,
        handleContactSubmit,
        mergedColleges,
        filteredColleges,
        selectCollege,
        stepCollege,
    };
}
