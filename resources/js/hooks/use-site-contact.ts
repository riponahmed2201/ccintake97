import { usePage } from '@inertiajs/react';

export type SiteContact = {
    email: string;
    phone: string;
    address: string;
    hours: string;
};

const FALLBACK: SiteContact = {
    email: 'secretariat@intake97.com',
    phone: '+880 1711 000097',
    address: 'Dhaka, Bangladesh',
    hours: 'Sun – Thu · 10:00 – 18:00 (Dhaka time)',
};

/** Public contact details, edited in Admin → Settings and shared with every page. */
export function useSiteContact(): SiteContact {
    const { site } = usePage().props as unknown as {
        site?: Partial<SiteContact>;
    };

    return { ...FALLBACK, ...site };
}
