import type {
    Article,
    Business,
    College,
    Committee,
    Event,
} from '@/types/intake97';

export interface WelcomeMetrics {
    total_members: number;
    verified_members: number;
    total_colleges: number;
    intake_year: number;
}

export interface CmsSlideItem {
    src: string;
    college: string;
    caption: string;
    position: string;
    dim: number;
}

export interface CmsMilestoneItem {
    year: string;
    title: string;
    tagline: string;
    description: string;
    is_highlighted?: boolean;
}

export interface CmsGalleryItem {
    src: string;
    title: string;
    place: string;
}

/** A photo for the "Our story" section, managed in Admin → Our Story Photos. */
export interface StoryPhotoItem {
    id: number;
    title: string;
    /** Short label above the title, usually a college code. */
    place: string;
    src: string;
    width: number | null;
    height: number | null;
}

export interface CmsData {
    storyPhotos?: StoryPhotoItem[];
    heroSlides?: CmsSlideItem[];
    heroConfig?: {
        headline?: string | null;
        highlight?: string | null;
        subtitle?: string | null;
        primary_cta?: string | null;
        secondary_cta?: string | null;
    };
    milestones?: CmsMilestoneItem[];
    galleryItems?: CmsGalleryItem[];
    aboutConfig?: import('@/components/landing/LandingAbout').AboutConfig;
    reunionConfig?: import('@/components/landing/LandingReunion').ReunionConfig;
    sectors?: import('@/components/landing/LandingSectors').SectorItem[] | null;
    welfare?:
        | import('@/components/landing/LandingWelfare').WelfareItem[]
        | null;
    /** Optional sections an admin can switch on in Landing Sections → Visibility. */
    visibility?: { reunion?: boolean; committee?: boolean };
}

export interface WelcomeProps {
    colleges: (College & { members_count: number })[];
    events: Event[];
    articles: Article[];
    committee: Committee | null;
    businesses?: Business[];
    metrics: WelcomeMetrics;
    cms?: CmsData;
}

export type MergedCollege = {
    short_name: string;
    name: string;
    established: number;
    location: string;
    region: string;
    houses: string;
    /** Cadets admitted in 1997; null until confirmed. */
    cadets: number | null;
    houseList: {
        name: string;
        color?: string | null;
        image_url?: string | null;
        image_credit?: string | null;
    }[];
    tagline: string;
    id: number | string;
    members_count: number;
    website: string;
    association_url: string;
    logo_url: string | null;
    /** Main picture chosen in Admin → Cadet Colleges; null falls back to the built-in photo. */
    cover_url: string | null;
    /** 1-based place in the order set in Admin → Cadet Colleges. */
    position: number;
};
