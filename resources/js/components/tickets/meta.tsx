/** Labels and badges shared by the member's ticket list and ticket page. */
export const TICKET_CATEGORIES = [
    { value: 'membership', label: 'Membership & Verification Assistance' },
    { value: 'event', label: 'Event Registration & Passes' },
    { value: 'business', label: 'Business Directory Listing' },
    { value: 'technical', label: 'Technical Issue / Bug' },
    { value: 'general', label: 'General Association Inquiry' },
    { value: 'other', label: 'Other' },
];

export const categoryLabel = (value: string) =>
    TICKET_CATEGORIES.find((item) => item.value === value)?.label ??
    value.charAt(0).toUpperCase() + value.slice(1);

const STATUS_STYLES: Record<string, string> = {
    open: 'bg-[#FFF8DD] text-[#B45309]',
    resolved: 'bg-[#EAFFF1] text-[#0E7A33]',
    closed: 'bg-[#F5F5F7] text-[#4B5675]',
};

export function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex rounded-md px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap capitalize ${STATUS_STYLES[status] ?? 'bg-[#F1F6FF] text-[#1B84FF]'}`}
        >
            {status === 'waiting_member'
                ? 'Waiting for you'
                : status.replace(/_/g, ' ')}
        </span>
    );
}

export const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
