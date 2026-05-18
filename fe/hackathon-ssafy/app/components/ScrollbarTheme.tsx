'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollbarTheme() {
    const pathname = usePathname();
    const isHome = pathname === '/';

    useEffect(() => {
        if (!isHome) {
            document.documentElement.classList.add('scrollbar-light');
            return;
        }

        document.documentElement.classList.remove('scrollbar-light');

        const sentinel = document.getElementById('scrollbar-light-start');
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
                    document.documentElement.classList.add('scrollbar-light');
                } else {
                    document.documentElement.classList.remove('scrollbar-light');
                }
            },
            { threshold: 0, rootMargin: '0px 0px -70% 0px' }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [isHome]);

    return null;
}
