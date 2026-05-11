'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export interface HeroSectionProps {
    headline: string;
    subtext: string;
    ctaText: string;
    ctaHref: string;
}

export default function HeroSection({ headline, subtext, ctaText, ctaHref }: HeroSectionProps) {
    const [particlesReady, setParticlesReady] = useState(false);

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => setParticlesReady(true));
    }, []);

    return (
        <section className="relative min-h-225 pt-19 pb-48 bg-[#00001E] overflow-visible text-white">
            {/* Background image + vignette — clipped separately so bleed image can overflow */}
            <div className="absolute inset-0 overflow-hidden">
                <Image src="/background.png" alt="" fill quality={90} className="object-cover object-center" priority />
                <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_50%,rgba(6,8,26,0)_0%,rgba(6,8,26,0.55)_75%,rgba(6,8,26,0.92)_100%)]" />
            </div>

            {/* Bottom fade — outside overflow:hidden so it can be tall enough */}
            <div className="absolute bottom-0 left-0 right-0 h-50 pointer-events-none z-3 bg-[linear-gradient(to_top,white_0%,rgba(255,255,255,0.9)_18%,rgba(255,255,255,0.6)_38%,rgba(255,255,255,0.25)_58%,rgba(255,255,255,0.05)_78%,transparent_100%)]" />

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
            <div className="relative z-20 max-w-360 mx-auto px-25 pt-14 pb-16 lg:pb-0 lg:relative">
                <div className="lg:max-w-[560px]">
                    <span className="block font-mono text-[12px] tracking-[0.2em] uppercase text-[#7c8cff] mb-3.5">
                        {subtext}
                    </span>
                    <h1 className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.02em] text-[#e6ebff] leading-[1.12] whitespace-pre-line">
                        {headline}
                    </h1>
                </div>

                {/* Event card — stacked on mobile, absolute on desktop */}
                <aside className="mt-8 lg:absolute lg:top-8 lg:right-25 lg:w-150 bg-[rgba(10,14,40,0.72)] backdrop-blur-xl border border-[rgba(150,170,255,0.18)] rounded-[22px] p-9 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.6)]">
                    <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] uppercase text-[#8a93b8]">
                        <span>Event Details</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80]" />
                    </div>
                    <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#e6ebff] mt-4 mb-5">
                        해커톤 세부 사항
                    </h2>
                    {[
                        { k: 'Date', v: '2026.06.27 — 06.29' },
                        { k: 'Venue', v: 'Kakao 판교 아지트' },
                        { k: 'Prize Pool', v: '₩ 50,000,000' },
                        { k: 'Slots', v: '120 teams' },
                        { k: 'Apply by', v: '06.10 23:59' },
                    ].map(({ k, v }) => (
                        <div
                            key={k}
                            className="flex items-baseline justify-between gap-4 py-4 border-t border-[rgba(150,170,255,0.18)]"
                        >
                            <span className="font-mono text-[12px] tracking-[0.14em] uppercase text-[#8a93b8] shrink-0">
                                {k}
                            </span>
                            <span className="text-[18px] font-semibold text-[#e6ebff] text-right">{v}</span>
                        </div>
                    ))}
                    <div className="flex flex-wrap gap-2.5 mt-[22px]">
                        <a
                            href={ctaHref}
                            className="inline-flex items-center gap-2 px-[22px] py-[14px] rounded-full bg-[#3b5cff] text-[#0a0d22] font-semibold text-[15px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),0_12px_30px_-12px_rgba(59,92,255,0.7)] hover:brightness-110 transition-all"
                        >
                            {ctaText} <span className="font-mono">→</span>
                        </a>
                        <a
                            href="#"
                            className="inline-flex items-center px-[22px] py-[14px] rounded-full border border-[rgba(150,170,255,0.18)] bg-white/[0.06] backdrop-blur-sm text-[#e6ebff] font-semibold text-[15px] hover:bg-white/10 transition-colors"
                        >
                            안내 PDF
                        </a>
                    </div>
                </aside>
            </div>

            {/* Bleed image — overflows section bottom by 160px on desktop */}
            <div className="hidden lg:block absolute inset-0 pointer-events-none z-4">
                <div className="max-w-360 mx-auto relative h-full">
                    <div className="absolute left-19 top-63 w-180 drop-shadow-[0_60px_80px_rgba(0,0,0,0.55)] animate-float">
                        <Image
                            src="/hero-3d.webp"
                            alt=""
                            width={720}
                            height={600}
                            className="object-contain object-left"
                            style={{ width: '100%', height: 'auto' }}
                            priority
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
