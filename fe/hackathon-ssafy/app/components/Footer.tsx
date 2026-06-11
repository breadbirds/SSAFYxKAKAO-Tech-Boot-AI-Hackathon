import Link from 'next/link';
import ScrollToTop from './ScrollToTop';

const SPONSORS = [
    { name: '고용노동부', logo: '/logos/ministry of Employment and Laber.svg' },
    { name: 'SAMSUNG', logo: '/logos/samsung.svg' },
    { name: 'KAKAO', logo: '/logos/kakao.svg' },
    //{ name: 'GitHub', logo: '/logos/Github.png' },
];

export default function Footer() {
    return (
        <footer className="bg-slate-50 border-t border-slate-100">
            <div className="site-container py-10 flex flex-col items-center gap-6">
                {/* 주관 + 후원 — 중앙 정렬, ScrollToTop 우측 절대 위치 */}
                <div className="relative w-full flex flex-col md:flex-row items-center justify-center gap-10">
                    {/* 주관 */}
                    <div className="flex items-center gap-4">
                        <span className="hidden md:inline text-[11px] tracking-widest text-slate-400">주관</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/ssafy-logo-remove-background.png"
                            alt="SSAFY"
                            className="h-9 w-auto object-contain"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/kakao-logo-remove-background.png"
                            alt="Kakao Tech Bootcamp"
                            className="h-12 w-auto object-contain"
                        />
                    </div>

                    {/* 구분선 */}
                    <div className="hidden md:block w-px h-8 bg-slate-200" />

                    {/* 후원 */}
                    <div className="flex items-center gap-5">
                        <span className="hidden md:inline text-[11px] tracking-widest text-slate-400">후원</span>
                        {SPONSORS.map(({ name, logo }) => (
                            <div key={name} className="h-8 w-24 flex items-center justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={logo}
                                    alt={name}
                                    className="max-h-full w-auto object-contain grayscale opacity-50"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="hidden md:block md:absolute md:right-0">
                        <ScrollToTop />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <p className="text-[12px] text-slate-300">© 2026 SSAFY × KAKAO TECH BOOTCAMP · All rights reserved.</p>
                    <span className="text-slate-200 select-none">·</span>
                    <Link href="/privacy" className="text-[12px] text-slate-400 hover:text-slate-600 transition-colors">
                        개인정보 처리 방침
                    </Link>
                </div>
            </div>
        </footer>
    );
}
