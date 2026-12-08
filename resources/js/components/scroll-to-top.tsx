import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 360);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    if (!visible) return null;

    return (
        <button
            type="button"
            aria-label="Scroll to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FFC27D]/30 bg-gradient-to-br from-[#A30B0B] via-[#5E0A0A] to-[#8B0505] text-white shadow-[0_12px_28px_-8px_rgba(94,10,10,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 md:right-6 md:bottom-6"
        >
            <ArrowUp className="h-4.5 w-4.5" />
        </button>
    );
}
