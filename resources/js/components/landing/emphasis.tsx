import { Fragment, type ReactNode } from 'react';

/**
 * Render admin-entered text where `*words*` become the accent (gold / italic)
 * style used in section titles, e.g. "Bound by a *shared* beginning."
 */
export function withEmphasis(text: string, emClassName: string): ReactNode {
    const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);

    return parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
            <em key={i} className={emClassName}>
                {part.slice(1, -1)}
            </em>
        ) : (
            <Fragment key={i}>{part}</Fragment>
        ),
    );
}

/** Split admin-entered body text into paragraphs on blank lines. */
export function paragraphs(text: string): string[] {
    return text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
}

/** A trimmed non-empty string, or null. */
export function filled(value?: string | null): string | null {
    const v = value?.trim();
    return v ? v : null;
}
