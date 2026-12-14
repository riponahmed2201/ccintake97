import React, { useState } from 'react';
import BrandMark from '@/components/brand-mark';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    UserCircle,
    QrCode,
    Users,
    UserCheck,
    Calendar,
    Newspaper,
    Briefcase,
    GraduationCap,
    Bell,
    Bookmark,
    LifeBuoy,
    LogOut,
    Menu,
    X,
    Shield,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ExternalLink,
    Search,
    ChevronDown,
    KeyRound,
    AlertCircle,
    Images,
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { AuthUser } from '@/types';

interface MemberLayoutProps {
    children: React.ReactNode;
    title?: string;
    breadcrumbs?: { title: string; href?: string }[];
    fluid?: boolean;
}

const NAV_GROUPS = [
    {
        label: null,
        color: '#4C9AFF',
        items: [
            {
                label: 'Overview',
                href: '/member/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        label: 'Identity & Network',
        color: '#A78BFA',
        items: [
            { label: 'My Profile', href: '/member/profile', icon: UserCircle },
            {
                label: 'Digital Alumni ID',
                href: '/member/id-card',
                icon: QrCode,
            },
            {
                label: 'Alumni Directory',
                href: '/member/directory',
                icon: Users,
            },
            {
                label: 'My Connections',
                href: '/member/connections',
                icon: UserCheck,
            },
        ],
    },
    {
        label: 'Community',
        color: '#34D399',
        items: [
            {
                label: 'Reunions & Events',
                href: '/member/events',
                icon: Calendar,
            },
            {
                label: 'News & Notices',
                href: '/member/articles',
                icon: Newspaper,
            },
            { label: 'Gallery', href: '/member/gallery', icon: Images },
            {
                label: 'Business Network',
                href: '/member/businesses',
                icon: Briefcase,
            },
            {
                label: 'Mentorship Hub',
                href: '/member/mentorship',
                icon: GraduationCap,
            },
        ],
    },
    {
        label: 'Account',
        color: '#FBBF24',
        items: [
            {
                label: 'Notifications',
                href: '/member/notifications',
                icon: Bell,
            },
            { label: 'Saved Items', href: '/member/favorites', icon: Bookmark },
            {
                label: 'Help & Support',
                href: '/member/tickets',
                icon: LifeBuoy,
            },
        ],
    },
];

export default function MemberLayout({
    children,
    title,
    breadcrumbs = [],
    fluid = false,
}: MemberLayoutProps) {
    const page = usePage();
    const auth = (page.props as unknown as { auth?: { user?: AuthUser } }).auth
        ?.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    const isStaff = auth?.roles?.some((r) =>
        [
            'super_admin',
            'association_admin',
            'membership_manager',
            'membership_reviewer',
            'event_manager',
            'content_editor',
            'content_publisher',
        ].includes(r),
    );

    // From Inertia's page URL (identical on the server and in the browser) rather than
    // window.location, so the active menu item never differs between the two renders.
    const currentPath = page.url.split(/[?#]/)[0] || '/member/dashboard';

    return (
        <div className="flex min-h-screen bg-[#F4F5F9] font-ui text-[#071437] antialiased">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px] md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Metronic Tailwind Demo 1 Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/[0.06] bg-[#1B1B29] transition-all duration-300 ease-in-out ${
                    collapsed ? 'md:w-[76px]' : 'md:w-[270px]'
                } w-[270px] ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
            >
                {/* Brand Header + Metronic Floating Collapse Toggle */}
                <div className="relative flex h-[64px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#1B1B29] px-5">
                    <Link
                        href="/member/dashboard"
                        className="flex min-w-0 items-center gap-3"
                    >
                        <BrandMark
                            tone="light"
                            className="h-11 w-11 shrink-0"
                        />
                        {!collapsed && (
                            <div className="min-w-0">
                                <div className="truncate text-[16px] leading-tight font-bold tracking-tight text-white">
                                    ccIntake
                                    <span className="text-[#4C9AFF]">97</span>
                                </div>
                                <div className="text-[10px] font-medium tracking-[0.08em] text-[#8F93A8] uppercase">
                                    Alumni Portal
                                </div>
                            </div>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close menu"
                        className="rounded-lg p-1.5 text-[#A1A5B7] hover:bg-white/10 hover:text-white md:hidden"
                    >
                        <X className="size-5" />
                    </button>

                    {/* Metronic Edge Collapse Button */}
                    <button
                        type="button"
                        onClick={() => setCollapsed((c) => !c)}
                        aria-label={
                            collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                        }
                        className="absolute top-1/2 -right-3.5 hidden size-7 -translate-y-1/2 items-center justify-center rounded-md border border-white/10 bg-[#1B1B29] text-[#A1A5B7] shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-colors hover:border-[#4C9AFF]/50 hover:text-[#4C9AFF] md:flex"
                    >
                        {collapsed ? (
                            <ChevronsRight className="size-3.5" />
                        ) : (
                            <ChevronsLeft className="size-3.5" />
                        )}
                    </button>
                </div>

                {/* Metronic Demo 1 Categorized Navigation */}
                <nav className="flex-1 [scrollbar-width:none] space-y-5 overflow-y-auto px-3.5 py-4 [&::-webkit-scrollbar]:hidden">
                    {NAV_GROUPS.map((group, gi) => (
                        <div key={gi}>
                            {group.label && !collapsed && (
                                <div className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#8F93A8] uppercase">
                                    {group.label}
                                </div>
                            )}
                            {group.label && collapsed && (
                                <div className="mx-2 my-2 border-t border-white/[0.06]" />
                            )}
                            <div className="space-y-0.5">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive =
                                        currentPath === item.href ||
                                        (item.href !== '/member/dashboard' &&
                                            currentPath.startsWith(item.href));
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            title={
                                                collapsed
                                                    ? item.label
                                                    : undefined
                                            }
                                            className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] leading-[1.35] transition-colors duration-150 ${
                                                collapsed
                                                    ? 'justify-center px-0'
                                                    : ''
                                            } ${
                                                isActive
                                                    ? 'bg-white/[0.08] font-semibold text-white'
                                                    : 'font-medium text-[#B5B7C8] hover:bg-white/[0.05] hover:text-white'
                                            }`}
                                        >
                                            <Icon
                                                className="size-[18px] shrink-0 transition-opacity"
                                                style={{
                                                    color: group.color,
                                                    opacity: isActive ? 1 : 0.8,
                                                }}
                                                strokeWidth={1.75}
                                            />
                                            {!collapsed && (
                                                <span className="truncate">
                                                    {item.label}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Sidebar Footer */}
                <div className="shrink-0 space-y-1 border-t border-white/[0.06] p-3.5">
                    {isStaff && (
                        <Link
                            href="/admin/dashboard"
                            title={collapsed ? 'Admin Panel' : undefined}
                            className={`flex items-center rounded-lg bg-[#34D399]/15 px-3 py-2 text-[12.5px] font-semibold text-[#34D399] transition-colors hover:bg-[#34D399]/25 ${
                                collapsed
                                    ? 'justify-center px-0'
                                    : 'justify-between'
                            }`}
                        >
                            <span className="flex items-center gap-2.5">
                                <Shield
                                    className="size-[17px] shrink-0 text-[#34D399]"
                                    strokeWidth={1.75}
                                />
                                {!collapsed && <span>Admin Panel</span>}
                            </span>
                            {!collapsed && (
                                <ChevronRight className="size-3.5 text-[#34D399]" />
                            )}
                        </Link>
                    )}
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        title={collapsed ? 'Sign out' : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#B5B7C8] transition-colors hover:bg-[#F8285A]/15 hover:text-[#FF6B8B] ${
                            collapsed ? 'justify-center px-0' : ''
                        }`}
                    >
                        <LogOut
                            className="size-[18px] shrink-0"
                            strokeWidth={1.75}
                        />
                        {!collapsed && <span>Sign out</span>}
                    </Link>
                </div>
            </aside>

            {/* Main Content Shell */}
            <div
                className={`flex min-w-0 flex-1 flex-col bg-[#F4F5F9] transition-all duration-300 ${
                    collapsed ? 'md:pl-[76px]' : 'md:pl-[270px]'
                }`}
            >
                {/* Metronic Demo 1 Sticky Top Header */}
                <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#F1F1F4] bg-white px-4 sm:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open menu"
                            className="rounded-lg bg-[#1B1B29] p-2 text-white transition-colors hover:bg-[#2B2B40] md:hidden"
                        >
                            <Menu className="size-5" />
                        </button>

                        <div className="min-w-0">
                            {title && (
                                <div className="truncate text-[16px] leading-tight font-semibold text-[#071437]">
                                    {title}
                                </div>
                            )}
                            <div className="mt-0.5 flex items-center gap-1.5 overflow-hidden text-[12px] text-[#99A1B7]">
                                <Link
                                    href="/member/dashboard"
                                    className="hover:text-[#1B84FF]"
                                >
                                    Portal
                                </Link>
                                {breadcrumbs.map((b, i) => (
                                    <React.Fragment key={i}>
                                        <span>/</span>
                                        {b.href ? (
                                            <Link
                                                href={b.href}
                                                className="hover:text-[#1B84FF]"
                                            >
                                                {b.title}
                                            </Link>
                                        ) : (
                                            <span className="truncate font-medium text-[#4B5675]">
                                                {b.title}
                                            </span>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Toolbar Actions */}
                    <div className="flex items-center gap-2 sm:gap-2.5">
                        <Link
                            href="/member/directory"
                            className="hidden items-center gap-2 rounded-lg border border-[#DBDFE9] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#78829D] transition-colors hover:border-[#1B84FF]/40 hover:text-[#071437] lg:inline-flex"
                        >
                            <Search className="size-3.5 text-[#99A1B7]" />
                            <span>Find batchmates...</span>
                        </Link>

                        <Link
                            href="/"
                            title="Public Website"
                            className="hidden items-center gap-1.5 rounded-lg border border-[#DBDFE9] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#4B5675] transition-colors hover:bg-[#F9F9F9] hover:text-[#071437] sm:inline-flex"
                        >
                            <span>Public Site</span>
                            <ExternalLink className="size-3.5 text-[#99A1B7]" />
                        </Link>

                        <Link
                            href="/member/notifications"
                            aria-label="Notifications"
                            className="relative flex size-9 items-center justify-center rounded-lg border border-[#F1F1F4] bg-white text-[#78829D] transition-colors hover:bg-[#F9F9F9] hover:text-[#1B84FF]"
                        >
                            <Bell className="size-[17px]" strokeWidth={1.75} />
                        </Link>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors outline-none hover:bg-[#F9F9F9] focus-visible:ring-2 focus-visible:ring-[#1B84FF]/20"
                                >
                                    <div className="flex size-8 items-center justify-center rounded-full bg-[#F1F6FF] text-[13px] font-semibold text-[#1B84FF] ring-1 ring-[#1B84FF]/20">
                                        {auth?.name?.charAt(0) || 'M'}
                                    </div>
                                    <div className="hidden text-left sm:block">
                                        <div className="max-w-[130px] truncate text-[12.5px] font-semibold text-[#071437]">
                                            {auth?.name}
                                        </div>
                                    </div>
                                    <ChevronDown className="hidden size-3.5 text-[#99A1B7] sm:block" />
                                </button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                className="w-60 rounded-xl border border-[#F1F1F4] !bg-white p-1.5 !text-[#071437] shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
                            >
                                <div className="flex items-center gap-2.5 border-b border-[#F1F1F4] px-2.5 py-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F1F6FF] text-[13px] font-semibold text-[#1B84FF] ring-1 ring-[#1B84FF]/20">
                                        {auth?.name?.charAt(0) || 'M'}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="truncate text-[13px] font-semibold text-[#071437]">
                                            {auth?.name}
                                        </div>
                                        <div className="truncate text-[11.5px] text-[#99A1B7]">
                                            {auth?.email}
                                        </div>
                                    </div>
                                </div>

                                <div className="py-1">
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#4B5675] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF]"
                                    >
                                        <Link href="/member/profile">
                                            <UserCircle className="size-4 text-[#99A1B7]" />
                                            <span>My Profile</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#4B5675] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF]"
                                    >
                                        <Link href="/settings/security">
                                            <KeyRound className="size-4 text-[#99A1B7]" />
                                            <span>Password &amp; Security</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        asChild
                                        className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#4B5675] focus:!bg-[#F1F6FF] focus:!text-[#1B84FF]"
                                    >
                                        <Link href="/member/id-card">
                                            <QrCode className="size-4 text-[#99A1B7]" />
                                            <span>Digital Alumni ID</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    {isStaff && (
                                        <DropdownMenuItem
                                            asChild
                                            className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#17C653] focus:!bg-[#EAFFF1] focus:!text-[#17C653]"
                                        >
                                            <Link href="/admin/dashboard">
                                                <Shield className="size-4 text-[#17C653]" />
                                                <span>Admin Panel</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    )}
                                </div>

                                <DropdownMenuSeparator className="my-1 bg-[#F1F1F4]" />

                                <DropdownMenuItem
                                    asChild
                                    className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#F8285A] focus:!bg-[#FFEEF3] focus:!text-[#F8285A]"
                                >
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="w-full"
                                    >
                                        <LogOut className="size-4 text-[#F8285A]" />
                                        <span>Sign out</span>
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Incomplete College Profile Alert */}
                {auth?.member &&
                    !auth.member.college_id &&
                    currentPath !== '/member/profile' && (
                        <div className="flex flex-col justify-between gap-2 border-b border-[#F1F1F4] bg-[#FFFBEB] px-4 py-2.5 sm:flex-row sm:items-center sm:px-7">
                            <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#92400E]">
                                <AlertCircle className="size-4 shrink-0 text-[#D97706]" />
                                <span>
                                    Complete your college profile to unlock
                                    alumni directory access and membership
                                    verification.
                                </span>
                            </div>
                            <Link
                                href="/member/profile"
                                className="inline-flex shrink-0 items-center gap-1 self-start rounded-md bg-[#1B84FF] px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-[#006AE6] sm:self-auto"
                            >
                                Complete Profile
                                <ChevronRight className="size-3.5" />
                            </Link>
                        </div>
                    )}

                {/* Page Content (Fluid Full-Width White Container) */}
                <main
                    className={
                        fluid
                            ? 'w-full flex-1 bg-[#F4F5F9]'
                            : 'w-full flex-1 bg-[#F4F5F9] p-4 sm:p-6 lg:p-7'
                    }
                >
                    {children}
                </main>

                {/* Member Footer */}
                <footer className="border-t border-[#F1F1F4] bg-white px-4 py-4 sm:px-6 lg:px-7">
                    <div className="flex flex-col items-center justify-between gap-2 text-[12px] text-[#78829D] sm:flex-row">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                            <span className="font-semibold text-[#071437]">
                                CCINTAKE97.COM
                            </span>
                            <span>·</span>
                            <span>
                                © {new Date().getFullYear()} Cadet College 1997
                                Intake Alumni Network
                            </span>
                            <span>·</span>
                            <span className="italic">Friends Forever</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 font-medium">
                            <Link
                                href="/member/tickets"
                                className="transition-colors hover:text-[#1B84FF]"
                            >
                                Help &amp; Support
                            </Link>
                            <Link
                                href="/contact"
                                className="transition-colors hover:text-[#1B84FF]"
                            >
                                Contact
                            </Link>
                            <Link
                                href="/"
                                className="transition-colors hover:text-[#1B84FF]"
                            >
                                Public Site
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
