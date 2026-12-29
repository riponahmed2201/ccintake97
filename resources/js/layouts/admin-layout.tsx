import React, { useState } from 'react';
import BrandMark from '@/components/brand-mark';
import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    LayoutDashboard,
    Users,
    FileCheck2,
    GraduationCap,
    Award,
    Calendar,
    Newspaper,
    Briefcase,
    HeartHandshake,
    LifeBuoy,
    BarChart3,
    ShieldAlert,
    ShieldCheck,
    UserCog,
    Settings,
    LogOut,
    Menu,
    X,
    ExternalLink,
    ChevronRight,
    ChevronDown,
    UserCircle,
    KeyRound,
    Sparkles,
    LayoutTemplate,
    BookImage,
    Images,
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { NotificationBell } from '@/components/notifications/notification-bell';
import type { AuthUser } from '@/types';

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
    breadcrumbs?: { title: string; href?: string }[];
    fluid?: boolean;
}

const NAV_GROUPS = [
    {
        label: null,
        items: [
            {
                label: 'Dashboard',
                href: '/admin/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        label: 'Directory & Governance',
        items: [
            {
                label: 'Members',
                href: '/admin/members',
                can: ['members.view_all'],
                icon: Users,
            },
            {
                label: 'Applications',
                href: '/admin/applications',
                can: ['applications.view'],
                icon: FileCheck2,
            },
            {
                label: 'Cadet Colleges',
                href: '/admin/colleges',
                can: ['colleges.manage'],
                icon: GraduationCap,
            },
            {
                label: 'Professions',
                href: '/admin/professions',
                can: ['colleges.manage'],
                icon: Briefcase,
            },
            {
                label: 'Committees',
                href: '/admin/committees',
                can: ['committees.manage'],
                icon: Award,
            },
        ],
    },
    {
        label: 'Community & Operations',
        items: [
            {
                label: 'Events & Reunions',
                href: '/admin/events',
                can: ['events.view'],
                icon: Calendar,
            },
            {
                label: 'News & Notices',
                href: '/admin/articles',
                can: ['articles.view'],
                icon: Newspaper,
            },
            {
                label: 'Business Directory',
                href: '/admin/businesses',
                can: ['businesses.view'],
                icon: Briefcase,
            },
            {
                label: 'Initiatives',
                href: '/admin/initiatives',
                can: ['initiatives.manage'],
                icon: HeartHandshake,
            },
            {
                label: 'Support Tickets',
                href: '/admin/tickets',
                can: ['tickets.manage', 'tickets.reply'],
                icon: LifeBuoy,
            },
        ],
    },
    {
        label: 'Website & CMS',
        items: [
            {
                label: 'Hero & Banners',
                href: '/admin/cms/hero',
                top: true,
                icon: Sparkles,
            },
            {
                label: 'Landing Sections',
                href: '/admin/cms/sections',
                top: true,
                icon: LayoutTemplate,
            },
            {
                label: 'Campus Gallery',
                href: '/admin/gallery',
                can: ['gallery.manage'],
                icon: Images,
            },
            {
                label: 'Our Story Photos',
                href: '/admin/story-photos',
                can: ['gallery.manage'],
                icon: BookImage,
            },
        ],
    },
    {
        label: 'System & Security',
        items: [
            { label: 'Users', href: '/admin/users', top: true, icon: UserCog },
            {
                label: 'Roles & Permissions',
                href: '/admin/roles',
                top: true,
                icon: ShieldCheck,
            },
            {
                label: 'Reports',
                href: '/admin/reports',
                can: ['reports.view'],
                icon: BarChart3,
            },
            {
                label: 'Audit Logs',
                href: '/admin/audit-logs',
                can: ['audit.view'],
                icon: ShieldAlert,
            },
            {
                label: 'Website Settings',
                href: '/admin/settings',
                top: true,
                icon: Settings,
            },
            { label: 'User Manual', href: '/user-manual', icon: BookOpen },
        ],
    },
];

const COLLEGE_ADMIN_PAGES = [
    '/admin/gallery',
    '/admin/story-photos',
    '/user-manual',
];

export default function AdminLayout({
    children,
    title,
    breadcrumbs = [],
    fluid = false,
}: AdminLayoutProps) {
    const page = usePage();
    const auth = (page.props as unknown as { auth?: { user?: AuthUser } }).auth
        ?.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    // Only offer the pages this account can open (the routes enforce the same rules).
    const roles = auth?.roles ?? [];
    const permissions = auth?.permissions ?? [];
    // A college admin only has their college's photos.
    const collegeOnly =
        roles.includes('college_admin') &&
        !roles.includes('super_admin') &&
        !permissions.includes('admin.access');
    const homeHref = collegeOnly ? '/admin/gallery' : '/admin/dashboard';
    const canOpen = (item: { href: string; can?: string[]; top?: boolean }) => {
        if (roles.includes('super_admin')) return true;
        if (collegeOnly) return COLLEGE_ADMIN_PAGES.includes(item.href);
        if (item.top) return roles.includes('association_admin');
        return !item.can || item.can.some((p) => permissions.includes(p));
    };
    const navGroups = NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter(canOpen),
    })).filter((group) => group.items.length > 0);

    // From Inertia's page URL (identical on the server and in the browser) rather than
    // window.location, so the active menu item never differs between the two renders.
    const currentPath = page.url.split(/[?#]/)[0] || '/admin/dashboard';

    return (
        <div className="flex min-h-screen bg-[#F4F5F9] font-ui text-[#071437] antialiased">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px] md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Metronic Tailwind Demo 1 Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/[0.06] bg-[#09090B] transition-all duration-300 ease-in-out ${
                    collapsed ? 'md:w-[76px]' : 'md:w-[270px]'
                } w-[270px] ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
            >
                {/* Brand Header */}
                <div className="relative flex h-[64px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#09090B] px-5">
                    <Link
                        href={homeHref}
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
                                <div className="text-[10px] font-medium tracking-[0.08em] text-[#71717A] uppercase">
                                    Admin Panel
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
                </div>

                {/* Navigation */}
                <nav className="flex-1 [scrollbar-width:none] space-y-5 overflow-y-auto px-3.5 py-4 [&::-webkit-scrollbar]:hidden">
                    {navGroups.map((group, gi) => (
                        <div key={gi}>
                            {group.label && !collapsed && (
                                <div className="mb-1.5 px-3 text-[12px] font-medium text-[#71717A] uppercase">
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
                                        (item.href !== '/admin/dashboard' &&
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
                                            className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] leading-5 transition-colors duration-150 ${
                                                collapsed
                                                    ? 'justify-center px-0'
                                                    : ''
                                            } ${
                                                isActive
                                                    ? 'bg-[#18181B] font-semibold text-[#155DFC]'
                                                    : 'font-medium text-[#D4D4D8] hover:bg-white/[0.04] hover:text-white'
                                            }`}
                                        >
                                            <Icon
                                                className={`size-[18px] shrink-0 transition-colors ${
                                                    isActive
                                                        ? 'text-[#155DFC]'
                                                        : 'text-[#71717A] group-hover:text-[#D4D4D8]'
                                                }`}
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
                    <Link
                        href="/member/dashboard"
                        title={collapsed ? 'Member Portal' : undefined}
                        className={`flex items-center rounded-lg px-3 py-2 text-[14px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.04] hover:text-white ${
                            collapsed
                                ? 'justify-center px-0'
                                : 'justify-between'
                        }`}
                    >
                        <span className="flex items-center gap-2.5">
                            <ExternalLink
                                className="size-[18px] shrink-0 text-[#71717A]"
                                strokeWidth={1.75}
                            />
                            {!collapsed && <span>Member Portal</span>}
                        </span>
                        {!collapsed && (
                            <ChevronRight className="size-3.5 text-[#71717A]" />
                        )}
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        title={collapsed ? 'Sign out' : undefined}
                        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium text-[#D4D4D8] transition-colors hover:bg-[#F8285A]/15 hover:text-[#FF6B8B] ${
                            collapsed ? 'justify-center px-0' : ''
                        }`}
                    >
                        <LogOut
                            className="size-[18px] shrink-0 text-[#71717A]"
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
                {/* Sticky Top Header */}
                <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-[#F1F1F4] bg-white px-4 sm:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open menu"
                            className="rounded-lg bg-[#09090B] p-2 text-white transition-colors hover:bg-[#27272A] md:hidden"
                        >
                            <Menu className="size-5" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setCollapsed((c) => !c)}
                            aria-label={
                                collapsed
                                    ? 'Expand sidebar'
                                    : 'Collapse sidebar'
                            }
                            title={
                                collapsed
                                    ? 'Expand sidebar'
                                    : 'Collapse sidebar'
                            }
                            aria-expanded={!collapsed}
                            className="-ml-2 hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#4B5675] transition-colors outline-none hover:bg-[#F1F6FF] hover:text-[#1B84FF] focus-visible:ring-2 focus-visible:ring-[#1B84FF]/30 md:flex"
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
                                    href={homeHref}
                                    className="hover:text-[#1B84FF]"
                                >
                                    Admin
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
                            href="/user-manual"
                            title="User Manual"
                            aria-label="User Manual"
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#DBDFE9] bg-white px-2.5 text-[12.5px] font-medium whitespace-nowrap text-[#4B5675] transition-colors hover:bg-[#F9F9F9] hover:text-[#071437] lg:px-3"
                        >
                            <BookOpen className="size-3.5 text-[#99A1B7]" />
                            <span className="hidden lg:inline">
                                User Manual
                            </span>
                        </Link>

                        <Link
                            href="/"
                            title="Public Website"
                            className="hidden items-center gap-1.5 rounded-lg border border-[#DBDFE9] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#4B5675] transition-colors hover:bg-[#F9F9F9] hover:text-[#071437] sm:inline-flex"
                        >
                            <span>Public Site</span>
                            <ExternalLink className="size-3.5 text-[#99A1B7]" />
                        </Link>

                        {!collegeOnly && (
                            <NotificationBell href="/admin/notifications" />
                        )}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors outline-none hover:bg-[#F9F9F9] focus-visible:ring-2 focus-visible:ring-[#1B84FF]/20"
                                >
                                    <div className="flex size-8 items-center justify-center rounded-full bg-[#F1F6FF] text-[13px] font-semibold text-[#1B84FF] ring-1 ring-[#1B84FF]/20">
                                        {auth?.name?.charAt(0) || 'A'}
                                    </div>
                                    <div className="hidden text-left sm:block">
                                        <div className="max-w-[130px] truncate text-[12.5px] font-semibold text-[#071437]">
                                            {auth?.name}
                                        </div>
                                        <div className="text-[10.5px] font-medium text-[#1B84FF]">
                                            {auth?.roles?.[0]
                                                ? auth.roles[0]
                                                      .replace(/_/g, ' ')
                                                      .toUpperCase()
                                                : 'ADMIN'}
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
                                        {auth?.name?.charAt(0) || 'A'}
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
                                        <Link href="/member/dashboard">
                                            <ExternalLink className="size-4 text-[#99A1B7]" />
                                            <span>Member Portal</span>
                                        </Link>
                                    </DropdownMenuItem>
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

                {/* Fluid White Content Container */}
                <main
                    className={
                        fluid
                            ? 'w-full flex-1 bg-[#F4F5F9]'
                            : 'w-full flex-1 bg-[#F4F5F9] p-4 sm:p-6 lg:p-7'
                    }
                >
                    {children}
                </main>

                {/* Admin Footer */}
                <footer className="border-t border-[#F1F1F4] bg-white px-4 py-4 sm:px-6 lg:px-7">
                    <div className="flex flex-col items-center justify-between gap-2 text-[12px] text-[#78829D] sm:flex-row">
                        <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#071437]">
                                CCINTAKE97.COM
                            </span>
                            <span>·</span>
                            <span>
                                © {new Date().getFullYear()} Cadet College 1997
                                Intake Alumni Network
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 font-medium">
                            {!collegeOnly && (
                                <>
                                    <Link
                                        href="/admin/reports"
                                        className="transition-colors hover:text-[#1B84FF]"
                                    >
                                        Reports
                                    </Link>
                                    <Link
                                        href="/admin/audit-logs"
                                        className="transition-colors hover:text-[#1B84FF]"
                                    >
                                        Audit Logs
                                    </Link>
                                    <Link
                                        href="/admin/settings"
                                        className="transition-colors hover:text-[#1B84FF]"
                                    >
                                        Settings
                                    </Link>
                                </>
                            )}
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
