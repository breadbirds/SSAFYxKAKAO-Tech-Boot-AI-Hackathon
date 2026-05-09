'use client';

import { useState, useEffect } from 'react';
import FadeIn from './FadeIn';

export interface StatusSectionProps {
    deadline: string; // ISO 8601
}

function calcRemaining(deadline: string) {
    const diff = Math.max(0, new Date(deadline).getTime() - Date.now());
    return {
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
    };
}

export default function StatusSection({ deadline }: StatusSectionProps) {
    const [time, setTime] = useState<ReturnType<typeof calcRemaining> | null>(null);

    useEffect(() => {
        const id = setInterval(() => setTime(calcRemaining(deadline)), 1000);
        return () => clearInterval(id);
    }, [deadline]);

    const units = [
        { v: time?.d, u: '일' },
        { v: time?.h, u: '시간' },
        { v: time?.m, u: '분' },
        { v: time?.s, u: '초' },
    ];

    return (
        <section className="bg-white min-h-200 flex flex-col items-center justify-center gap-10 py-10">
            <FadeIn>
                <span className="text-2xl md:text-4xl font-bold tracking-[0.15em] uppercase text-[#3b5cff]">
                    제출 마감까지
                </span>
            </FadeIn>

            <FadeIn delay={150} className="flex items-end justify-center gap-8 md:gap-14">
                {units.map(({ v, u }) => (
                    <div key={u} className="flex items-end gap-0.5">
                        <span className="text-[80px] md:text-[120px] lg:text-[120px] font-bold tracking-tight text-[#00001E] tabular-nums leading-none">
                            {v != null ? String(v).padStart(2, '0') : '--'}
                        </span>
                        <span className="text-sm md:text-base font-medium text-gray-300 mb-3 md:mb-5">{u}</span>
                    </div>
                ))}
            </FadeIn>
        </section>
    );
}
