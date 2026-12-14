import { usePage } from '@inertiajs/react';

export type SiteContact = {
    email: string;
    phone: string;
    phones: string[];
    address: string;
    hours: string;
};

const FALLBACK: SiteContact = {
    email: 'ccintake97@gmail.com',
    phone: '01817181781, 01926662227',
    phones: ['01817181781', '01926662227'],
    address: '',
    hours: '',
};

/** Public contact details, edited in Admin → Settings and shared with every page. */
export function useSiteContact(): SiteContact {
    const { site } = usePage().props as unknown as {
        site?: Partial<SiteContact>;
    };

    return { ...FALLBACK, ...site };
}

/** tel: link for a phone number; Bangladeshi numbers written as 01XXXXXXXXX become +8801XXXXXXXXX. */
export function telHref(number: string): string {
    const digits = number.replace(/[^+\d]/g, '');

    return `tel:${/^0\d{10}$/.test(digits) ? `+88${digits}` : digits}`;
}
