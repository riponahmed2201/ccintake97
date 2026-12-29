import { useEffect, useRef, useState } from 'react';
import { HOUSE_DOT } from '@/components/landing/house-colors';
import type { MergedCollege } from '@/components/landing/types';

type House = MergedCollege['houseList'][number];

/** House photos are hidden for now. Set to true to bring the photo cards back. */
const SHOW_HOUSE_PHOTOS: boolean = false;

const FLAG_SHAPE = 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)';

/** Small card without a photo: a soft tint of the house colour, a flag and the name. */
function CompactHouseCard({ house }: { house: House }) {
    const colour = (house.color && HOUSE_DOT[house.color]) || '#091324';

    return (
        <article
            className="relative isolate flex items-center gap-3 overflow-hidden rounded-xl border bg-white px-3.5 py-4 sm:gap-4 sm:px-5"
            style={{
                // Two-digit suffixes are the opacity of the house colour.
                borderColor: `color-mix(in srgb, ${colour} 35%, #D9DCE3)`,
                backgroundImage: `linear-gradient(100deg, ${colour}2E, ${colour}12)`,
            }}
        >
            <span
                aria-hidden="true"
                className="absolute -top-2 right-5 -z-10 hidden h-[4.75rem] w-12 opacity-[0.14] sm:block"
                style={{ backgroundColor: colour, clipPath: FLAG_SHAPE }}
            />
            <span
                aria-hidden="true"
                className="shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
            >
                <span
                    className="block h-11 w-7 sm:h-12 sm:w-8"
                    style={{ backgroundColor: colour, clipPath: FLAG_SHAPE }}
                />
            </span>
            <div className="min-w-0">
                <h4 className="font-serif text-lg leading-tight font-medium break-words text-brand-navy sm:text-xl">
                    {house.name}
                </h4>
                {house.color && (
                    <p className="mt-1 text-xs font-medium text-[#4A4F5C]">
                        {house.color}
                    </p>
                )}
            </div>
        </article>
    );
}

/** A house with no photo yet shows its own colour, so the row never has an empty hole. */
// Each card without its own photo shows a different part of the college picture.
const CROP_ORIGINS = ['0% 40%', '100% 40%', '50% 0%', '50% 100%'];

function HouseCard({
    house,
    fallbackImage,
    index,
}: {
    house: House;
    fallbackImage?: string | null;
    index: number;
}) {
    const colour = house.color ? HOUSE_DOT[house.color] : undefined;

    return (
        <article className="group w-[72%] shrink-0 snap-start overflow-hidden rounded-xl border border-brand-navy/[0.08] bg-white shadow-[0_6px_20px_-14px_rgba(11,18,32,0.25)] transition-shadow duration-300 hover:shadow-[0_14px_30px_-16px_rgba(11,18,32,0.35)] sm:w-auto">
            <div
                className="relative aspect-[4/3] overflow-hidden"
                style={{
                    background: colour
                        ? `linear-gradient(135deg, ${colour}, rgba(0,0,0,0.4))`
                        : 'linear-gradient(135deg, #1B2A44, #091324)',
                }}
            >
                {house.image_url ? (
                    <img
                        src={house.image_url}
                        alt={`${house.name} house`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
                    />
                ) : (
                    <>
                        {/* No house photo yet: the college's own picture under the house colour. */}
                        {fallbackImage && (
                            <img
                                src={fallbackImage}
                                alt=""
                                aria-hidden="true"
                                loading="lazy"
                                style={{
                                    transformOrigin:
                                        CROP_ORIGINS[
                                            index % CROP_ORIGINS.length
                                        ],
                                }}
                                className="absolute inset-0 h-full w-full scale-[1.45] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.55] motion-reduce:transition-none"
                            />
                        )}
                    </>
                )}
                <span
                    aria-hidden="true"
                    className="absolute top-3 left-4 h-14 w-9 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
                    style={{
                        backgroundColor: colour ?? '#FFFFFF',
                        clipPath:
                            'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
                    }}
                />
                {colour && (
                    <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1.5"
                        style={{ backgroundColor: colour }}
                    />
                )}
            </div>
            <div className="p-3.5">
                <h4 className="font-serif text-base leading-tight font-medium text-brand-navy">
                    {house.name}
                </h4>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#4A4F5C]">
                    {colour && (
                        <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                            style={{ backgroundColor: colour }}
                        />
                    )}
                    {house.color ? `${house.color} house` : 'House'}
                </p>
            </div>
        </article>
    );
}

/** The houses of the selected college, one card each (photo set in Admin → Cadet Colleges). */
export function LandingHouses({
    houses,
    collegeName,
    fallbackImage,
}: {
    houses: House[];
    collegeName: string;
    fallbackImage?: string | null;
}) {
    const row = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState(0);

    // Which card is in front on a phone, worked out from how far the row has been swiped.
    useEffect(() => {
        const el = row.current;
        if (!el) return;
        const onScroll = () => {
            const cards = Array.from(el.children) as HTMLElement[];
            if (cards.length < 2) return;
            const step = cards[1].offsetLeft - cards[0].offsetLeft;
            setCurrent(
                Math.min(
                    cards.length - 1,
                    Math.max(0, Math.round(el.scrollLeft / step)),
                ),
            );
        };
        el.addEventListener('scroll', onScroll, { passive: true });
        return () => el.removeEventListener('scroll', onScroll);
    }, [houses.length]);

    const showCard = (i: number) => {
        const el = row.current;
        const card = el?.children[i] as HTMLElement | undefined;
        if (!el || !card) return;
        el.scrollTo({
            left:
                card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft),
            behavior: 'smooth',
        });
    };

    if (houses.length === 0) return null;

    return (
        <div className="animate-in duration-500 fade-in">
            <div className="flex items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.24em] text-[#8B0505] uppercase">
                        Houses
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-brand-navy sm:text-3xl">
                        The houses of {collegeName}
                    </h3>
                </div>
            </div>
            {SHOW_HOUSE_PHOTOS ? (
                <div
                    ref={row}
                    className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
                >
                    {houses.map((h, i) => (
                        <HouseCard
                            index={i}
                            key={h.name}
                            house={h}
                            fallbackImage={fallbackImage}
                        />
                    ))}
                </div>
            ) : (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] sm:gap-4">
                    {houses.map((h) => (
                        <CompactHouseCard key={h.name} house={h} />
                    ))}
                </div>
            )}
            {SHOW_HOUSE_PHOTOS && houses.length > 1 && (
                <div
                    className="mt-3 flex items-center justify-center gap-1 sm:hidden"
                    role="group"
                    aria-label="Houses"
                >
                    {houses.map((h, i) => (
                        <button
                            key={h.name}
                            type="button"
                            onClick={() => showCard(i)}
                            aria-label={`Show ${h.name} house`}
                            aria-current={i === current}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center"
                        >
                            <span
                                className={`block h-2 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-[#8B0505]' : 'w-2 bg-brand-navy/25'}`}
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
