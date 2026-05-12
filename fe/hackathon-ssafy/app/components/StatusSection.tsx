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
    const [time, setTime] = useState(() => calcRemaining(deadline));

    useEffect(() => {
        const id = setInterval(() => setTime(calcRemaining(deadline)), 1000);
        return () => clearInterval(id);
    }, [deadline]);

    const pad = (v: number) => String(v).padStart(2, '0');

    return (
        <section className="bg-white border-b border-[#e5e7eb]">
            <div className="site-container pt-5 pb-50 text-center">
            <FadeIn>
                <p className="text-[22px] font-bold tracking-[-0.01em] text-[#061E91] mb-6">제출 마감까지</p>
            </FadeIn>

            <FadeIn delay={100}>
                <div
                    className="inline-flex items-baseline gap-4.5 font-(family-name:--font-geist-sans) font-bold text-[48px] sm:text-[64px] md:text-[72px] leading-none tracking-[-0.03em] tabular-nums text-[#111827]"
                    aria-label="마감까지 남은 시간"
                >
                    <span>
                        <span className="text-[#061E91]">D-</span>
                        <span className="text-[#061E91]" suppressHydrationWarning>{time.d}</span>
                    </span>
                    <span
                        className="self-center inline-block w-px h-10 md:h-14 bg-[#e5e7eb] mx-1"
                        aria-hidden="true"
                    />
                    <span suppressHydrationWarning>{pad(time.h)}</span>
                    <span className="text-[#e5e7eb] font-normal">:</span>
                    <span suppressHydrationWarning>{pad(time.m)}</span>
                    <span className="text-[#e5e7eb] font-normal">:</span>
                    <span suppressHydrationWarning>{pad(time.s)}</span>
                </div>
            </FadeIn>
            </div>
        </section>
    );
}
