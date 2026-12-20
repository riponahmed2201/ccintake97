import { useId, useState } from 'react';
import { COUNTRIES, COUNTRY_ALIASES, countryName } from '@/lib/countries';

function search(query: string) {
    const q = query.trim().toLowerCase();

    if (!q) return COUNTRIES;

    const alias = COUNTRY_ALIASES[q];
    const rank = (c: (typeof COUNTRIES)[number]) => {
        const label = c.label.toLowerCase();

        if (c.value === alias || label === q) return 0;
        if (label.startsWith(q)) return 1;

        return label.includes(q) ? 2 : 3;
    };

    return COUNTRIES.filter((c) => rank(c) < 3).sort(
        (a, b) => rank(a) - rank(b),
    );
}

/** A country field you can type in. It reports the two-letter country code. */
export function CountryInput({
    value,
    onChange,
    className,
}: {
    value: string;
    onChange: (code: string) => void;
    className?: string;
}) {
    const listId = useId();
    // null while the member is not typing; the field then shows the saved country.
    const [query, setQuery] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const matches = search(query ?? '');

    const close = () => {
        setOpen(false);
        setQuery(null);
    };

    const pick = (code: string) => {
        onChange(code);
        close();
    };

    return (
        <div className="relative">
            <input
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                autoComplete="off"
                placeholder="Type country name"
                className={className}
                value={query ?? countryName(value) ?? ''}
                onFocus={(e) => {
                    e.target.select();
                    setOpen(true);
                    setActive(0);
                }}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(true);
                    setActive(0);
                }}
                onBlur={() => {
                    // Accept a typed name that can only mean one country.
                    const best = query?.trim() ? matches[0] : undefined;

                    if (
                        best &&
                        (matches.length === 1 ||
                            best.label.toLowerCase() ===
                                query?.trim().toLowerCase())
                    ) {
                        onChange(best.value);
                    }

                    close();
                }}
                onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        setOpen(true);
                        const step = e.key === 'ArrowDown' ? 1 : -1;
                        const next = Math.min(
                            Math.max(active + step, 0),
                            matches.length - 1,
                        );
                        setActive(next);
                        document
                            .getElementById(`${listId}-${next}`)
                            ?.scrollIntoView({ block: 'nearest' });
                    } else if (e.key === 'Enter' && open) {
                        e.preventDefault();

                        if (matches[active]) pick(matches[active].value);
                    } else if (e.key === 'Escape') {
                        close();
                    }
                }}
            />
            {open && (
                <ul
                    id={listId}
                    role="listbox"
                    className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-[#F1F1F4] bg-white p-1 text-[13px] text-[#071437] shadow-[0_12px_32px_-8px_rgba(7,20,55,0.16)]"
                >
                    {matches.map((c, i) => (
                        <li
                            key={c.value}
                            id={`${listId}-${i}`}
                            role="option"
                            aria-selected={c.value === value}
                            // mousedown fires before the input's blur
                            onMouseDown={(e) => {
                                e.preventDefault();
                                pick(c.value);
                            }}
                            className={`cursor-pointer rounded-lg px-2.5 py-2 hover:bg-[#F1F6FF] ${i === active ? 'bg-[#F1F6FF] text-[#1B84FF]' : ''}`}
                        >
                            {c.label}
                        </li>
                    ))}
                    {matches.length === 0 && (
                        <li className="px-2.5 py-2 text-[#99A1B7]">
                            No country found
                        </li>
                    )}
                </ul>
            )}
        </div>
    );
}
