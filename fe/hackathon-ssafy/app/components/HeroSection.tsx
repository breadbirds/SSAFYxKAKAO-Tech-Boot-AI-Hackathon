'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import SubmitButton from '@/app/components/SubmitButton';
import { useAuth } from '@/lib/auth';

export interface HeroSectionProps {
    headline: string;
    subtext?: string;
    ctaText: string;
    ctaHref: string;
}

export default function HeroSection({ headline, subtext, ctaText, ctaHref }: HeroSectionProps) {
    const [particlesReady, setParticlesReady] = useState(false);
    const { data: user } = useAuth();
    const isOperator = user?.role === 'OPERATOR';

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => setParticlesReady(true));
    }, []);

    return (
        <section className="relative min-h-screen flex flex-col justify-center pt-10 bg-[#00001E] overflow-visible text-white">
            {/* Background image */}
            <div className="absolute inset-0 overflow-hidden">
                <Image src="/background.png" alt="" fill quality={90} className="object-cover object-center" priority />
                <div className="absolute bottom-0 left-0 right-0 h-30 bg-[linear-gradient(to_top,#00001E_0%,transparent_100%)]" />
            </div>

            {/* Particles */}
            {particlesReady && (
                <Particles
                    id="hero-particles"
                    className="absolute inset-0 z-1"
                    options={{
                        fullScreen: { enable: false },
                        particles: {
                            number: { value: 60 },
                            color: { value: ['#7c8cff', '#e6ebff', '#4ade80'] },
                            opacity: { value: { min: 0.1, max: 0.5 } },
                            size: { value: { min: 1, max: 2.5 } },
                            move: { enable: true, speed: 0.4, direction: 'none', random: true, outModes: 'out' },
                            links: { enable: true, color: '#7c8cff', opacity: 0.15, distance: 120, width: 1 },
                        },
                        detectRetina: true,
                    }}
                />
            )}

            {/* Body */}
            <div className="relative z-20 site-container w-full py-16 lg:py-20 lg:flex lg:items-start lg:justify-between lg:gap-12">
                <div className="relative overflow-visible lg:max-w-[560px] lg:pt-8">
                    {subtext && (
                        <span className="block text-[12px] tracking-[0.2em] uppercase text-[#7c8cff] mb-3.5">
                            {subtext}
                        </span>
                    )}
                    <h1 className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.02em] text-[#e6ebff] leading-[1.12] whitespace-pre-line">
                        {headline}
                    </h1>
                    {/* 3D bleed image — top-full로 텍스트 바로 아래에 고정 */}
                    <div className="hidden lg:block absolute top-[calc(100%+16px)] -left-5 w-175 drop-shadow-[0_60px_80px_rgba(0,0,0,0.55)] animate-float pointer-events-none">
                        <Image
                            src="/hero-3d.webp"
                            alt=""
                            width={720}
                            height={600}
                            className="object-contain object-left"
                            style={{ width: '74%', height: 'auto' }}
                            priority
                        />
                    </div>
                </div>

                {/* Event card */}
                <aside className="mt-8 lg:mt-0 lg:w-150 lg:shrink-0 bg-[rgba(10,14,40,0.72)] backdrop-blur-xl border border-[rgba(150,170,255,0.18)] rounded-[22px] p-6 sm:p-9 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">
                    <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#64DCFF]">
                        <span>Event Details</span>
                    </div>
                    <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#e6ebff] mt-4 mb-5">
                        해커톤 세부 사항
                    </h2>
                    {[
                        { k: '날짜', v: '06.13(토) - 06.14(일) · 무박 2일' },
                        { k: '장소', v: '카카오 AI 캠퍼스' },
                        { k: '주제', v: 'AI 민생 10대 프로젝트' },
                        { k: '참가 팀', v: 'SSAFY 6팀 + Kakao Tech Bootcamp 6팀 · 총 12팀' },
                        { k: '참가 특전', v: '삼성전자 · 카카오 대표상' },
                    ].map(({ k, v }) => (
                        <div
                            key={k}
                            className="flex items-baseline justify-between gap-4 py-4 border-t border-[rgba(150,170,255,0.18)]"
                        >
                            <span className="text-[14px] tracking-[0.14em] uppercase text-[#8a93b8] shrink-0">{k}</span>
                            <span className="text-[14px] sm:text-[18px] font-semibold text-[#e6ebff] text-right">
                                {v}
                            </span>
                        </div>
                    ))}
                    {isOperator && (
                        <div className="mt-5.5">
                            <SubmitButton href={ctaHref} variant="ghost" className="w-full sm:w-auto py-3.25 text-[15px] leading-[1.4] tracking-[-0.01em]">
                                {ctaText}
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                >
                                    <path d="M5 12h14M13 5l7 7-7 7" />
                                </svg>
                            </SubmitButton>
                        </div>
                    )}
                </aside>
            </div>

            {/* Scroll indicator — only on tall viewports */}
            <div className="hidden [@media(min-height:920px)]:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1.5 text-white/40 pointer-events-none">
                <span className="text-[11px] tracking-[0.2em] uppercase">Scroll</span>
                <svg
                    className="w-5 h-5 animate-bounce"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </div>
        </section>
    );
}
