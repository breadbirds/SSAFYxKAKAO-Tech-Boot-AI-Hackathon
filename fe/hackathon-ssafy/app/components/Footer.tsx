import ScrollToTop from './ScrollToTop';

export default function Footer() {
    return (
        <footer className="bg-slate-50 border-t border-slate-100">
            <div className="site-container py-10 flex flex-col md:flex-row items-start justify-between gap-8">
                <div className="flex flex-col gap-8">
                    <div className="flex items-center gap-6">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/ssafy-logo-remove-background.png"
                            alt="SSAFY"
                            className="h-9 w-auto object-contain"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/kakao-logo-remove-background.png"
                            alt="Kakao"
                            className="h-12 w-auto object-contain"
                        />
                    </div>
                    <p className="text-[12px] text-slate-300">
                        © 2026 SSAFY × KAKAO TECH BOOTCAMP · All rights reserved.
                    </p>
                </div>
                <ScrollToTop />
            </div>
        </footer>
    );
}
