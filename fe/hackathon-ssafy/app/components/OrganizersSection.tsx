const partnerLogos = [
    { src: '/logos/samsung.png', alt: 'Samsung' },
    { src: '/logos/kakao.png', alt: 'Kakao' },
];

const half = Array(8).fill(partnerLogos).flat();
const marqueeItems = [...half, ...half];

export default function OrganizersSection() {
    return (
        <section className="bg-slate-50 py-16 sm:py-20">
            <div className="site-container flex flex-col items-center gap-10 sm:gap-15">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900">함께하는 기관</h2>

                <div className="flex items-center justify-center gap-6 sm:gap-10">
                    <div className="flex w-28 sm:w-40 justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/ssafy-logo-remove-background.png"
                            alt="SSAFY"
                            className="h-8 sm:h-10 w-auto object-contain"
                        />
                    </div>

                    {/* <span className="text-xl sm:text-3xl font-light text-slate-300">×</span> */}

                    <div className="flex w-28 sm:w-40 justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/kakao-logo-remove-background.png"
                            alt="Kakao"
                            className="h-10 sm:h-14 w-auto object-contain"
                        />
                    </div>
                </div>
            </div>

            {/* 마퀴 — site-container 밖에서 full width */}
            <div className="mt-10 w-full overflow-hidden">
                <div className="animate-marquee flex gap-20" style={{ width: 'max-content' }}>
                    {marqueeItems.map((logo, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={i}
                            src={logo.src}
                            alt={logo.alt}
                            className="h-6 w-auto object-contain grayscale opacity-50 hover:opacity-80 hover:grayscale-0 transition-all duration-300 shrink-0"
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
