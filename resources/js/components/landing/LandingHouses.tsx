import { HOUSE_DOT } from '@/components/landing/house-colors';
import type { MergedCollege } from '@/components/landing/types';

type House = MergedCollege['houseList'][number];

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
                        <span
                            aria-hidden="true"
                            className="absolute top-3 left-4 h-14 w-9 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
                            style={{
                                backgroundColor: colour ?? '#FFFFFF',
                                clipPath:
                                    'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
                            }}
                        />
                    </>
                )}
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
            <div className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
                {houses.map((h, i) => (
                    <HouseCard
                        index={i}
                        key={h.name}
                        house={h}
                        fallbackImage={fallbackImage}
                    />
                ))}
            </div>
        </div>
    );
}
