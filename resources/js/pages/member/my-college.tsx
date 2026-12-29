import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { School, Search, ShieldCheck } from 'lucide-react';
import MemberLayout from '@/layouts/member-layout';
import { Input } from '@/components/ui/input';
import { assetUrl } from '@/lib/utils';

type CollegeMember = {
    id: number;
    is_me: boolean;
    name: string | null;
    avatar_path: string | null;
    cadet_name: string | null;
    cadet_no: string | null;
    house_name: string | null;
    designation: string | null;
    organization: string | null;
};

type Props = {
    college: {
        name: string;
        short_name: string | null;
        location: string | null;
        established_year: number | null;
        logo_url: string | null;
    } | null;
    members: {
        data: CollegeMember[];
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    } | null;
    canSeeMembers: boolean;
    search: string;
};

const card =
    'rounded-xl border border-[#F1F1F4] bg-white shadow-[0_3px_4px_0_rgba(0,0,0,0.03)]';

export default function MyCollege({
    college,
    members,
    canSeeMembers,
    search,
}: Props) {
    const [term, setTerm] = useState(search);

    const find = (event: React.FormEvent) => {
        event.preventDefault();
        router.get('/member/my-college', term.trim() ? { search: term } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <MemberLayout
            title="My College"
            breadcrumbs={[{ title: 'My College' }]}
        >
            <Head title="My College - CCINTAKE97.COM" />

            {!college ? (
                <div className={`${card} p-10 text-center`}>
                    <p className="text-[14px] text-[#4B5675]">
                        Your college is not set yet.
                    </p>
                    <Link
                        href="/member/profile"
                        className="mt-2 inline-block text-[13px] font-semibold text-[#1B84FF] hover:underline"
                    >
                        Add it in My Profile
                    </Link>
                </div>
            ) : (
                <div className="space-y-5">
                    <section
                        className={`${card} flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:p-6 sm:text-left`}
                    >
                        <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F1F6FF] text-[#1B84FF]">
                            {college.logo_url ? (
                                <img
                                    src={college.logo_url}
                                    alt=""
                                    className="size-full object-contain p-1.5"
                                />
                            ) : (
                                <School className="size-8" />
                            )}
                        </span>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-[20px] font-bold text-[#071437]">
                                {college.name}
                            </h1>
                            <p className="mt-1 text-[13px] text-[#4B5675]">
                                {[
                                    college.short_name,
                                    college.location,
                                    college.established_year &&
                                        `Established ${college.established_year}`,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        </div>
                        {members && (
                            <div className="rounded-lg bg-[#FCFCFC] px-5 py-3 text-center ring-1 ring-[#F1F1F4]">
                                <span className="block text-[22px] font-bold text-[#071437]">
                                    {members.total}
                                </span>
                                <span className="text-[12px] text-[#4B5675]">
                                    {search ? 'Found' : 'Members'}
                                </span>
                            </div>
                        )}
                    </section>

                    {!canSeeMembers ? (
                        <div
                            className={`${card} flex flex-col items-center gap-2 p-10 text-center`}
                        >
                            <ShieldCheck className="size-8 text-[#99A1B7]" />
                            <p className="text-[14px] text-[#4B5675]">
                                Your college members will appear here once your
                                membership is verified.
                            </p>
                        </div>
                    ) : (
                        members && (
                            <>
                                <form onSubmit={find} className="relative">
                                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#99A1B7]" />
                                    <Input
                                        type="search"
                                        value={term}
                                        onChange={(e) =>
                                            setTerm(e.target.value)
                                        }
                                        placeholder="Search by name, cadet name or number, then press Enter"
                                        className="h-10 bg-white pl-9 text-[13px]"
                                    />
                                </form>

                                {members.data.length === 0 ? (
                                    <p
                                        className={`${card} p-10 text-center text-[13px] text-[#78829D]`}
                                    >
                                        No members found.
                                    </p>
                                ) : (
                                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        {members.data.map((m) => (
                                            <li key={m.id}>
                                                <Link
                                                    href={
                                                        m.is_me
                                                            ? '/member/profile'
                                                            : `/member/directory/${m.id}`
                                                    }
                                                    className={`${card} flex h-full items-center gap-4 p-4 transition-colors hover:border-[#1B84FF]/40`}
                                                >
                                                    <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F1F6FF] text-[18px] font-semibold text-[#1B84FF]">
                                                        {m.avatar_path ? (
                                                            <img
                                                                src={assetUrl(
                                                                    `/storage/${m.avatar_path}`,
                                                                )}
                                                                alt=""
                                                                className="size-full object-cover"
                                                            />
                                                        ) : (
                                                            m.name?.charAt(0)
                                                        )}
                                                    </span>
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-[15px] font-semibold text-[#071437]">
                                                            {m.name}
                                                            {m.is_me && (
                                                                <span className="ml-2 rounded-full bg-[#F1F6FF] px-2 py-0.5 text-[11px] text-[#1B84FF]">
                                                                    You
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="block truncate text-[13px] text-[#4B5675]">
                                                            {[
                                                                m.cadet_name,
                                                                m.cadet_no &&
                                                                    `No. ${m.cadet_no}`,
                                                                m.house_name,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' · ')}
                                                        </span>
                                                        <span className="block truncate text-[12.5px] text-[#78829D]">
                                                            {[
                                                                m.designation,
                                                                m.organization,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(', ')}
                                                        </span>
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {members.last_page > 1 && (
                                    <nav className="flex items-center justify-between text-[13px] font-semibold">
                                        {members.prev_page_url ? (
                                            <Link
                                                href={members.prev_page_url}
                                                className="text-[#1B84FF]"
                                            >
                                                ← Previous
                                            </Link>
                                        ) : (
                                            <span />
                                        )}
                                        <span className="text-[#78829D]">
                                            Page {members.current_page} of{' '}
                                            {members.last_page}
                                        </span>
                                        {members.next_page_url ? (
                                            <Link
                                                href={members.next_page_url}
                                                className="text-[#1B84FF]"
                                            >
                                                Next →
                                            </Link>
                                        ) : (
                                            <span />
                                        )}
                                    </nav>
                                )}
                            </>
                        )
                    )}
                </div>
            )}
        </MemberLayout>
    );
}
