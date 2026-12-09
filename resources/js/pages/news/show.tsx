import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    Clock,
    UserRound,
} from 'lucide-react';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LANDING_CONTAINER } from '@/components/landing/layout';
import PublicSiteHeader from '@/components/public-site-header';
import { SignupDialogProvider } from '@/contexts/signup-dialog-context';
import { assetUrl } from '@/lib/utils';
import type { Article } from '@/types/intake97';

type Related = Pick<
    Article,
    'id' | 'title' | 'slug' | 'excerpt' | 'cover_image_path' | 'published_at'
> & { category?: { name: string } | null };

const storageUrl = (path?: string | null) =>
    path ? `/storage/${path.replace(/^\/+/, '')}` : null;

const formatDate = (iso?: string | null) =>
    iso
        ? new Date(iso).toLocaleDateString(undefined, {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

export default function NewsShow({
    article,
    related = [],
    readingMinutes = 1,
}: {
    article: Article;
    related?: Related[];
    readingMinutes?: number;
}) {
    const cover = storageUrl(article.cover_image_path);
    const published = formatDate(article.published_at);
    const category = article.category?.name ?? 'Gazette';
    const author = article.author?.name ?? 'Central Secretariat';
    const description = article.seo_description || article.excerpt || '';

    return (
        <SignupDialogProvider>
            <Head title={article.seo_title || article.title}>
                {description && (
                    <meta
                        head-key="description"
                        name="description"
                        content={description}
                    />
                )}
                <meta
                    head-key="og:title"
                    property="og:title"
                    content={article.title}
                />
                {description && (
                    <meta
                        head-key="og:description"
                        property="og:description"
                        content={description}
                    />
                )}
                <meta head-key="og:type" property="og:type" content="article" />
                {cover && (
                    <meta
                        head-key="og:image"
                        property="og:image"
                        content={cover}
                    />
                )}
            </Head>

            <div className="min-h-screen bg-white font-sans text-brand-navy antialiased">
                <PublicSiteHeader surface="white" />

                <header className="relative isolate overflow-hidden bg-[#07111F] text-white">
                    <img
                        src={assetUrl('/images/auth-bg.svg')}
                        alt=""
                        aria-hidden
                        className="pointer-events-none absolute inset-0 -z-10 size-full object-cover"
                    />
                    <div
                        className={`${LANDING_CONTAINER} pt-10 pb-14 sm:pt-14 sm:pb-20`}
                    >
                        <Link
                            href="/news"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFC27D] transition-colors hover:text-white"
                        >
                            <ArrowLeft className="size-4" /> All news
                        </Link>
                        <span className="mt-8 block w-fit rounded-full border border-[#FFC27D]/40 bg-[#FFC27D]/10 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-[#FFC27D] uppercase">
                            {category}
                        </span>
                        <h1 className="mt-5 max-w-4xl font-serif text-[2rem] leading-[1.12] font-medium tracking-[-0.02em] text-balance sm:text-5xl">
                            {article.title}
                        </h1>
                        {article.excerpt && (
                            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/75">
                                {article.excerpt}
                            </p>
                        )}
                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/65">
                            <span className="inline-flex items-center gap-2">
                                <UserRound className="size-4 text-[#FFC27D]" />
                                {author}
                            </span>
                            {published && (
                                <span className="inline-flex items-center gap-2">
                                    <CalendarDays className="size-4 text-[#FFC27D]" />
                                    {published}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-2">
                                <Clock className="size-4 text-[#FFC27D]" />
                                {readingMinutes} min read
                            </span>
                        </div>
                    </div>
                </header>

                <main id="main-content">
                    {cover && (
                        <div className={`${LANDING_CONTAINER} -mt-8 sm:-mt-12`}>
                            <figure className="relative z-10 overflow-hidden rounded-2xl bg-brand-navy shadow-[0_30px_70px_-34px_rgba(7,17,31,0.55)]">
                                <img
                                    src={cover}
                                    alt={article.title}
                                    className="aspect-[16/9] w-full object-cover lg:aspect-[21/9]"
                                />
                            </figure>
                        </div>
                    )}

                    <div className={`${LANDING_CONTAINER} py-12 sm:py-16`}>
                        <article
                            className="article-body max-w-3xl"
                            dangerouslySetInnerHTML={{
                                __html: article.body || article.content || '',
                            }}
                        />
                    </div>

                    {related.length > 0 && (
                        <section className="border-t border-brand-navy/[0.06] bg-[#F8FAFC] py-16 sm:py-20">
                            <div className={LANDING_CONTAINER}>
                                <div className="flex items-end justify-between gap-4">
                                    <h2 className="font-serif text-3xl font-medium sm:text-4xl">
                                        More{' '}
                                        <em className="font-normal text-[#8B0505] italic">
                                            dispatches.
                                        </em>
                                    </h2>
                                    <Link
                                        href="/news"
                                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B0505]"
                                    >
                                        All news
                                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </Link>
                                </div>
                                <div className="mt-8 grid gap-5 md:grid-cols-3">
                                    {related.map((r) => {
                                        const img = storageUrl(
                                            r.cover_image_path,
                                        );
                                        return (
                                            <Link
                                                key={r.id}
                                                href={`/news/${r.slug}`}
                                                className="group flex flex-col overflow-hidden rounded-2xl border border-brand-navy/[0.08] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(11,18,32,0.35)]"
                                            >
                                                {img ? (
                                                    <img
                                                        src={img}
                                                        alt=""
                                                        loading="lazy"
                                                        className="aspect-[16/9] w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex aspect-[16/9] w-full items-end bg-gradient-to-br from-[#0B1B33] via-[#07111F] to-[#3a0b0b] p-5">
                                                        <span className="text-[11px] font-semibold tracking-[0.2em] text-[#FFC27D] uppercase">
                                                            ccIntake97
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex flex-1 flex-col p-6">
                                                    <span className="text-[11px] font-semibold tracking-[0.18em] text-[#8B0505] uppercase">
                                                        {r.category?.name ??
                                                            'Gazette'}
                                                    </span>
                                                    <h3 className="mt-3 font-serif text-xl leading-snug font-medium group-hover:text-[#8B0505]">
                                                        {r.title}
                                                    </h3>
                                                    {r.excerpt && (
                                                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-navy/60">
                                                            {r.excerpt}
                                                        </p>
                                                    )}
                                                    <span className="mt-auto pt-5 text-xs text-brand-navy/45">
                                                        {formatDate(
                                                            r.published_at,
                                                        )}
                                                    </span>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                    )}
                </main>

                <LandingFooter />
            </div>
        </SignupDialogProvider>
    );
}
