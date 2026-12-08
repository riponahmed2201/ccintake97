import { ExternalLink } from 'lucide-react';
import { PHOTO_CREDITS } from '@/components/landing/constants';
import { LANDING_CONTAINER } from '@/components/landing/layout';

const LICENSE_URL: Record<string, string> = {
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
};

/** Wikimedia Commons search for the file title; the exact file extension is not recorded, so we search instead of guessing a URL. */
const sourceUrl = (title: string) => `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(title)}`;

/**
 * Attribution for the Wikimedia Commons photographs used across the site. CC BY-SA requires the
 * author, the licence and a link to be shown, so this list is public and linked from the footer.
 */
export function PhotoCredits() {
    return (
        <section id="credits" className="scroll-mt-24 border-t border-[#091324]/10 bg-white py-14 sm:py-16">
            <div className={LANDING_CONTAINER}>
                <h2 className="font-serif text-2xl font-medium text-brand-navy sm:text-3xl">Photo credits</h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4F5C]">
                    Campus photographs on this site come from Wikimedia Commons and are used under the licences below. Our thanks to the photographers.
                </p>
                <ul className="mt-8 grid grid-cols-1 gap-x-10 gap-y-4 text-sm md:grid-cols-2">
                    {PHOTO_CREDITS.map((c) => {
                        const license = LICENSE_URL[c.license];
                        return (
                            <li key={c.file} className="border-b border-[#091324]/[0.07] pb-3">
                                <a
                                    href={sourceUrl(c.file)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group inline-flex items-start gap-1.5 font-semibold text-brand-navy hover:text-[#8B0505]"
                                >
                                    {c.file}
                                    <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 opacity-50 group-hover:opacity-100" aria-hidden="true" />
                                </a>
                                <p className="mt-0.5 text-[#4A4F5C]">
                                    By {c.author} ·{' '}
                                    {license ? (
                                        <a href={license} target="_blank" rel="noopener noreferrer license" className="font-medium text-[#8B0505] underline-offset-4 hover:underline">
                                            {c.license}
                                        </a>
                                    ) : (
                                        <span>{c.license}</span>
                                    )}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
