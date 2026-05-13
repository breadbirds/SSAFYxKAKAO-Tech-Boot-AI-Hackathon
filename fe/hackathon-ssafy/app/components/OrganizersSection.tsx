const partnerLogos = [
    { src: '/logos/samsung.png', alt: 'Samsung' },
    { src: '/logos/kakao.png', alt: 'Kakao' },
];

const half = Array(8).fill(partnerLogos).flat();
const marqueeItems = [...half, ...half];

export default function OrganizersSection() {
    return (
        <section className="bg-slate-50 py-16 sm:py-32">
            <div className="site-container flex flex-col items-center gap-10 sm:gap-14">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900">주최 기관</h2>

                <div className="flex items-center justify-center gap-6 sm:gap-16">
                    <div className="flex flex-col items-center gap-2 sm:gap-3">
                        <span className="text-[36px] sm:text-[52px] font-extrabold text-[#3b5cff] leading-none tracking-tight">
                            SSAFY
                        </span>
                        <span className="whitespace-nowrap text-[9px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-slate-400">
                            Samsung SW AI Academy
                        </span>
                    </div>

                    <span className="text-xl sm:text-3xl font-light text-slate-300">×</span>

                    <div className="flex flex-col items-center gap-2 sm:gap-3">
                        <span className="text-[36px] sm:text-[52px] font-extrabold text-[#E8A000] leading-none tracking-tight">
                            Kakao
                        </span>
                        <span className="whitespace-nowrap text-[9px] sm:text-[11px] font-semibold tracking-[0.18em] uppercase text-slate-400">
                            KakaoTech Bootcamp
                        </span>
                    </div>
                </div>
            </div>

            {/* 마퀴 — site-container 밖에서 full width */}
            <div className="mt-14 w-full overflow-hidden">
                <div className="animate-marquee flex gap-20" style={{ width: 'max-content' }}>
                    {marqueeItems.map((logo, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={i}
                            src={logo.src}
                            alt={logo.alt}
                            className="h-8 w-auto object-contain grayscale opacity-50 hover:opacity-80 hover:grayscale-0 transition-all duration-300 shrink-0"
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
