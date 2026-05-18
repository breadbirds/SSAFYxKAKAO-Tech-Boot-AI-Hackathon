import ScrollToTop from './ScrollToTop';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-slate-100">
            <div className="site-container py-10 flex flex-col md:flex-row items-start justify-between gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-[13px] text-slate-400 leading-relaxed">
                        2026 SSAFY × KAKAO TECH BOOTCAMP 공동 주최 AI 해커톤.
                    </p>
                    <p className="text-[12px] text-slate-300">
                        © 2026 SSAFY × KAKAO TECH BOOTCAMP · All rights reserved.
                    </p>
                </div>
                <ScrollToTop />
            </div>
        </footer>
    );
}
