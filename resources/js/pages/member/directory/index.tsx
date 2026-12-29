import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MemberLayout from '@/layouts/member-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Search,
    GraduationCap,
    Briefcase,
    MapPin,
    UserPlus,
    UserCheck,
    LayoutGrid,
    List,
    ShieldCheck,
} from 'lucide-react';
import type { Member, College } from '@/types';

interface DirectoryIndexProps {
    members: {
        data: (Member & { is_connected?: boolean })[];
        current_page: number;
        last_page: number;
        total: number;
        links: any[];
    };
    colleges: College[];
    professions: string[];
    filters: {
        search?: string;
        college_id?: string;
        profession?: string;
        country?: string;
    };
}

export default function DirectoryIndex({
    members,
    colleges,
    professions,
    filters,
}: DirectoryIndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCollege, setSelectedCollege] = useState(
        filters.college_id || '',
    );
    const [selectedProfession, setSelectedProfession] = useState(
        filters.profession || '',
    );
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const applyFilter = (key: string, val: string) => {
        const query = {
            search,
            college_id: selectedCollege,
            profession: selectedProfession,
            [key]: val,
        };
        router.get('/member/directory', query, {
            preserveState: true,
            replace: true,
        });
    };

    const handleConnect = (memberId: number) => {
        router.post(`/member/connections/${memberId}/send`);
    };

    return (
        <MemberLayout
            title="Verified Alumni Directory"
            breadcrumbs={[{ title: 'Alumni Directory' }]}
        >
            <Head title="Alumni Directory - CCINTAKE97.COM" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Verified Batch Directory
                        </h1>
                        <p className="mt-1 text-xs text-slate-500">
                            Discover and connect with verified 1997 intake Cadet
                            College batchmates across the world.
                        </p>
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto dark:bg-slate-800">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`flex items-center gap-1 rounded-md p-1.5 text-xs font-semibold transition-colors ${
                                viewMode === 'grid'
                                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900'
                                    : 'text-slate-500 hover:text-slate-900'
                            }`}
                        >
                            <LayoutGrid className="size-3.5" /> Grid
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`flex items-center gap-1 rounded-md p-1.5 text-xs font-semibold transition-colors ${
                                viewMode === 'list'
                                    ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900'
                                    : 'text-slate-500 hover:text-slate-900'
                            }`}
                        >
                            <List className="size-3.5" /> List
                        </button>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <Card className="p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="relative">
                            <Search className="absolute top-2.5 left-3 size-4 text-slate-400" />
                            <Input
                                placeholder="Search by name, organization, designation..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' &&
                                    applyFilter('search', search)
                                }
                                className="pl-9 text-xs"
                            />
                        </div>

                        <select
                            value={selectedCollege}
                            onChange={(e) => {
                                setSelectedCollege(e.target.value);
                                applyFilter('college_id', e.target.value);
                            }}
                            className="rounded-md border bg-white p-2 text-xs dark:bg-slate-900"
                        >
                            <option value="">All Cadet Colleges</option>
                            {colleges.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.display_order}. {c.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={selectedProfession}
                            onChange={(e) => {
                                setSelectedProfession(e.target.value);
                                applyFilter('profession', e.target.value);
                            }}
                            className="rounded-md border bg-white p-2 text-xs dark:bg-slate-900"
                        >
                            <option value="">All Professions</option>
                            {professions.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>
                </Card>

                {/* Directory Content: Grid or List */}
                {members.data.length === 0 ? (
                    <Card className="p-12 text-center text-xs text-slate-400">
                        No verified alumni found matching the criteria.
                    </Card>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {members.data.map((m) => (
                            <Card
                                key={m.id}
                                className="flex flex-col justify-between overflow-hidden transition-all hover:border-indigo-300"
                            >
                                <CardContent className="space-y-4 p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
                                                {m.user?.name?.charAt(0)}
                                            </div>
                                            <div className="min-w-0">
                                                <Link
                                                    href={`/member/directory/${m.id}`}
                                                    className="block truncate text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white"
                                                >
                                                    {m.user?.name}
                                                </Link>
                                                <div className="font-mono text-[11px] text-slate-400">
                                                    {m.member_code}
                                                </div>
                                            </div>
                                        </div>

                                        <Badge
                                            variant="outline"
                                            className="border-emerald-300 text-[9px] text-emerald-600 capitalize"
                                        >
                                            <ShieldCheck className="mr-0.5 size-2.5" />{' '}
                                            Verified
                                        </Badge>
                                    </div>

                                    {/* Cadet College tag */}
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                                            <GraduationCap className="size-4 shrink-0 text-emerald-600" />
                                            <span className="truncate">
                                                {m.college?.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                            <Briefcase className="size-4 shrink-0 text-purple-600" />
                                            <span className="truncate">
                                                {m.profile?.designation
                                                    ? `${m.profile.designation}`
                                                    : '1997 Alumnus'}
                                                {m.profile?.organization
                                                    ? ` · ${m.profile.organization}`
                                                    : ''}
                                            </span>
                                        </div>
                                        {m.profile?.city && (
                                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                                <MapPin className="size-3.5 shrink-0 text-slate-400" />
                                                <span>
                                                    {m.profile.city},{' '}
                                                    {m.profile.country_code}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>

                                <div className="flex items-center justify-between border-t bg-slate-50 p-3 text-xs dark:bg-slate-800/40">
                                    <Link
                                        href={`/member/directory/${m.id}`}
                                        className="font-semibold text-indigo-600 hover:underline"
                                    >
                                        View Profile
                                    </Link>

                                    {m.is_connected ? (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                                            <UserCheck className="size-3.5" />{' '}
                                            Connected
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() => handleConnect(m.id)}
                                            className="inline-flex items-center gap-1 rounded-md border bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            <UserPlus className="size-3" />{' '}
                                            Connect
                                        </button>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card className="divide-y divide-slate-100 dark:divide-slate-800">
                        {members.data.map((m) => (
                            <div
                                key={m.id}
                                className="flex items-center justify-between p-4 hover:bg-slate-50/50"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                                        {m.user?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <Link
                                            href={`/member/directory/${m.id}`}
                                            className="text-xs font-bold text-slate-900 hover:underline dark:text-white"
                                        >
                                            {m.user?.name}
                                        </Link>
                                        <div className="text-[11px] text-slate-500">
                                            {m.college?.name} · Cadet No.{' '}
                                            {m.college_cadet_no}
                                        </div>
                                    </div>
                                </div>

                                <div className="hidden text-xs text-slate-600 sm:block">
                                    {m.profile?.designation || 'Alumnus'}{' '}
                                    {m.profile?.organization
                                        ? `at ${m.profile.organization}`
                                        : ''}
                                </div>

                                <div className="flex items-center gap-3">
                                    <Link
                                        href={`/member/directory/${m.id}`}
                                        className="text-xs font-semibold text-indigo-600 hover:underline"
                                    >
                                        Profile
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </Card>
                )}
            </div>
        </MemberLayout>
    );
}
