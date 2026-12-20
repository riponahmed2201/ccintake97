import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, UserRound } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * "Sign in" and "Apply for membership" always shown together in one box.
 * Signed-in visitors get the portal link instead.
 */
export function AuthActions({
    onApply,
    onDark = false,
    size = 'md',
    applyLabel = 'Apply for membership',
    className,
}: {
    onApply: () => void;
    /** Over a photo or dark background. */
    onDark?: boolean;
    size?: 'md' | 'lg';
    applyLabel?: string;
    className?: string;
}) {
    const signedIn = !!(usePage().props as { auth?: { user?: unknown } }).auth
        ?.user;

    const box = cn(
        'inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-md',
        onDark
            ? 'border-white/30 bg-black/35'
            : 'border-brand-navy/15 bg-white',
        className,
    );
    const item = cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full font-nav font-medium whitespace-nowrap transition-all duration-300',
        size === 'lg'
            ? 'px-4 py-3 text-sm sm:px-6 sm:text-base'
            : 'px-3 py-2 text-[13px] sm:px-4 sm:text-sm',
    );
    const primary =
        'bg-gradient-to-r from-[#A30B0B] via-[#5E0A0A] to-[#8B0505] text-white hover:brightness-110';

    if (signedIn) {
        return (
            <div className={box}>
                <Link href="/dashboard" className={cn(item, primary)}>
                    Member Portal <ArrowRight className="size-3.5" />
                </Link>
            </div>
        );
    }

    return (
        <div className={box}>
            <Link
                href="/login"
                className={cn(
                    item,
                    onDark
                        ? 'text-white hover:bg-white/15'
                        : 'text-brand-navy hover:bg-brand-navy/5',
                )}
            >
                <UserRound className="size-4" />
                Sign in
            </Link>
            <button
                type="button"
                onClick={onApply}
                className={cn(item, primary)}
            >
                <span className={size === 'md' ? 'sm:hidden' : 'hidden'}>
                    Apply
                </span>
                <span className={size === 'md' ? 'hidden sm:inline' : ''}>
                    {applyLabel}
                </span>
            </button>
        </div>
    );
}
