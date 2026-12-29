import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

/** Header bell with the number of unread notifications. */
export function NotificationBell({ href }: { href: string }) {
    const count =
        (
            usePage().props as unknown as {
                auth?: { unread_notifications?: number };
            }
        ).auth?.unread_notifications ?? 0;

    return (
        <Link
            href={href}
            aria-label={
                count > 0 ? `Notifications, ${count} unread` : 'Notifications'
            }
            className="relative flex size-9 items-center justify-center rounded-lg border border-[#F1F1F4] bg-white text-[#78829D] transition-colors hover:bg-[#F9F9F9] hover:text-[#1B84FF]"
        >
            <Bell className="size-[17px]" strokeWidth={1.75} />
            {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#F8285A] px-1 text-[10px] font-bold text-white">
                    {count > 9 ? '9+' : count}
                </span>
            )}
        </Link>
    );
}
