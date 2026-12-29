import { Head, Link, usePage } from '@inertiajs/react';
import { Info, Lightbulb, Menu, Search, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import BrandMark from '@/components/brand-mark';

interface Block {
    heading: string;
    text?: string;
    steps?: string[];
    items?: string[];
    notes?: { type: 'note' | 'warning' | 'tip'; text: string }[];
    shot?: { file: string; caption: string };
}

interface Section {
    id: string;
    group: string;
    title: string;
    intro: string;
    blocks: Block[];
}

const NOTE_STYLES = {
    note: {
        label: 'Note',
        icon: Info,
        box: 'border-[#1B84FF] bg-[#F1F6FF]',
        title: 'text-[#0B5FCC]',
    },
    warning: {
        label: 'Warning',
        icon: TriangleAlert,
        box: 'border-[#D97706] bg-[#FFF7E6]',
        title: 'text-[#92400E]',
    },
    tip: {
        label: 'Tip',
        icon: Lightbulb,
        box: 'border-[#17C653] bg-[#EAFFF1]',
        title: 'text-[#0F7A35]',
    },
};

/** Turns the **bold** parts of the manual text into <strong>. */
function rich(text: string): ReactNode[] {
    return text.split('**').map((part, i) =>
        i % 2 === 1 ? (
            <strong key={i} className="font-semibold text-[#071437]">
                {part}
            </strong>
        ) : (
            part
        ),
    );
}

const blockId = (section: Section, index: number) =>
    `${section.id}-${index + 1}`;

export default function UserManual({ sections }: { sections: Section[] }) {
    const { auth } = usePage().props as { auth?: { user?: unknown } };
    const [query, setQuery] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

    const needle = query.trim().toLowerCase();
    const visible = needle
        ? sections.filter((section) =>
              JSON.stringify(section).toLowerCase().includes(needle),
          )
        : sections;
    const groups = [...new Set(visible.map((section) => section.group))];
    const active =
        visible.find((section) => section.id === activeId) ?? visible[0];

    // The section under the header is the one the two side menus highlight.
    useEffect(() => {
        const onScroll = () => {
            const passed = [
                ...document.querySelectorAll<HTMLElement>(
                    '[data-manual-section]',
                ),
            ].filter((el) => el.getBoundingClientRect().top <= 140);
            setActiveId(passed.at(-1)?.id ?? sections[0]?.id ?? '');
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, [sections, needle]);

    return (
        <div className="min-h-screen scroll-smooth bg-white font-ui text-[#071437] antialiased">
            <Head title="User Manual" />

            <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#EEF0F4] bg-white px-4 sm:px-6">
                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                    aria-expanded={menuOpen}
                    className="rounded-lg p-2 hover:bg-[#F4F5F9] lg:hidden"
                >
                    {menuOpen ? (
                        <X className="size-5" />
                    ) : (
                        <Menu className="size-5" />
                    )}
                </button>
                <Link href="/" className="flex shrink-0 items-center gap-2.5">
                    <BrandMark tone="dark" className="size-10" />
                    <span className="hidden text-[16px] font-bold sm:block">
                        ccIntake97
                    </span>
                    <span className="rounded-full bg-[#8B0505]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#8B0505]">
                        User Manual v1.0
                    </span>
                </Link>

                <label className="relative ml-auto w-full max-w-xs">
                    <span className="sr-only">Search the manual</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#99A1B7]" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            window.scrollTo({ top: 0 });
                        }}
                        placeholder="Search..."
                        className="h-10 w-full rounded-lg border border-[#E4E6EF] bg-[#F9F9FB] pr-3 pl-9 text-[13.5px] outline-none focus:border-[#8B0505]"
                    />
                </label>
                <Link
                    href={auth?.user ? '/dashboard' : '/login'}
                    className="shrink-0 rounded-lg bg-[#8B0505] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#5E0A0A]"
                >
                    {auth?.user ? 'Portal' : 'Sign in'}
                </Link>
            </header>

            <div className="mx-auto flex max-w-[1400px]">
                <aside
                    className={`fixed top-16 bottom-0 left-0 z-20 w-64 shrink-0 overflow-y-auto border-r border-[#EEF0F4] bg-white px-3 py-5 lg:sticky lg:block lg:h-[calc(100vh-4rem)] ${menuOpen ? 'block shadow-xl' : 'hidden'}`}
                >
                    <nav aria-label="Manual sections" className="space-y-5">
                        {groups.map((group) => (
                            <div key={group}>
                                <div className="mb-1.5 px-3 text-[12px] font-bold tracking-wide text-[#99A1B7] uppercase">
                                    {group}
                                </div>
                                {visible
                                    .filter(
                                        (section) => section.group === group,
                                    )
                                    .map((section) => (
                                        <a
                                            key={section.id}
                                            href={`#${section.id}`}
                                            onClick={() => setMenuOpen(false)}
                                            className={`block rounded-lg px-3 py-2 text-[13.5px] leading-5 ${
                                                active?.id === section.id
                                                    ? 'bg-[#8B0505]/[0.07] font-semibold text-[#8B0505]'
                                                    : 'text-[#4B5675] hover:bg-[#F4F5F9]'
                                            }`}
                                        >
                                            {section.title}
                                        </a>
                                    ))}
                            </div>
                        ))}
                    </nav>
                </aside>

                <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">
                    <p className="text-[12.5px] text-[#99A1B7]">
                        <Link href="/" className="hover:text-[#8B0505]">
                            Home
                        </Link>{' '}
                        › User Manual
                    </p>
                    <h1 className="mt-2 text-[28px] font-bold">
                        How to use ccIntake97
                    </h1>
                    {!auth?.user && (
                        <p className="mt-3 text-[13.5px] text-[#4B5675]">
                            Admin?{' '}
                            <Link
                                href="/login"
                                className="font-semibold text-[#8B0505] underline"
                            >
                                Sign in
                            </Link>{' '}
                            to read the Admin Panel chapters.
                        </p>
                    )}

                    {visible.length === 0 && (
                        <p className="mt-10 text-[#4B5675]">
                            Nothing found for “{query}”.
                        </p>
                    )}

                    {visible.map((section) => (
                        <section
                            key={section.id}
                            id={section.id}
                            data-manual-section
                            className="scroll-mt-20 border-b border-[#EEF0F4] py-8 last:border-0"
                        >
                            <h2 className="text-[22px] font-bold">
                                {section.title}
                            </h2>
                            <p className="mt-2 text-[15px] leading-7 text-[#4B5675]">
                                {rich(section.intro)}
                            </p>

                            {section.blocks.map((block, i) => (
                                <div
                                    key={block.heading}
                                    id={blockId(section, i)}
                                    className="mt-7 scroll-mt-20"
                                >
                                    <h3 className="text-[17px] font-semibold">
                                        {block.heading}
                                    </h3>
                                    {block.text && (
                                        <p className="mt-2 text-[15px] leading-7 text-[#4B5675]">
                                            {rich(block.text)}
                                        </p>
                                    )}
                                    {block.steps && (
                                        <ol className="mt-3 space-y-2.5">
                                            {block.steps.map((step, n) => (
                                                <li
                                                    key={step}
                                                    className="flex gap-3 text-[15px] leading-7 text-[#4B5675]"
                                                >
                                                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#8B0505] text-[12px] font-semibold text-white">
                                                        {n + 1}
                                                    </span>
                                                    <span>{rich(step)}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                    {block.items && (
                                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-[#4B5675]">
                                            {block.items.map((item) => (
                                                <li key={item}>{rich(item)}</li>
                                            ))}
                                        </ul>
                                    )}
                                    {block.notes?.map((note) => {
                                        const style = NOTE_STYLES[note.type];

                                        return (
                                            <div
                                                key={note.text}
                                                className={`mt-4 rounded-r-lg border-l-4 px-4 py-3 ${style.box}`}
                                            >
                                                <div
                                                    className={`flex items-center gap-2 text-[13px] font-bold ${style.title}`}
                                                >
                                                    <style.icon className="size-4" />
                                                    {style.label}
                                                </div>
                                                <p className="mt-1 text-[14px] leading-6 text-[#4B5675]">
                                                    {rich(note.text)}
                                                </p>
                                            </div>
                                        );
                                    })}
                                    {block.shot && (
                                        <figure className="mt-5">
                                            <a
                                                href={`/user-manual/shots/${block.shot.file}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <img
                                                    src={`/user-manual/shots/${block.shot.file}`}
                                                    alt={block.shot.caption}
                                                    width={1280}
                                                    height={800}
                                                    loading="lazy"
                                                    className="h-auto w-full rounded-xl border border-[#E4E6EF] shadow-sm"
                                                />
                                            </a>
                                            <figcaption className="mt-2 text-center text-[12.5px] text-[#99A1B7]">
                                                {block.shot.caption}
                                            </figcaption>
                                        </figure>
                                    )}
                                </div>
                            ))}
                        </section>
                    ))}
                </main>

                <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-56 shrink-0 overflow-y-auto px-4 py-8 xl:block">
                    {active && (
                        <>
                            <div className="text-[12px] font-bold tracking-wide text-[#99A1B7] uppercase">
                                On This Page
                            </div>
                            <ul className="mt-3 space-y-2 border-l border-[#E4E6EF] pl-3 text-[13px]">
                                {active.blocks.map((block, i) => (
                                    <li key={block.heading}>
                                        <a
                                            href={`#${blockId(active, i)}`}
                                            className="text-[#4B5675] hover:text-[#8B0505]"
                                        >
                                            {block.heading}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </aside>
            </div>
        </div>
    );
}
