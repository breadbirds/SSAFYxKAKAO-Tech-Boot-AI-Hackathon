import ScrollToTop from './ScrollToTop';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-slate-100">
            <div className="site-container px-25 py-10 flex flex-col md:flex-row items-start justify-between gap-8">
                <div className="flex flex-col gap-4">
                    <p className="text-[13px] text-slate-400 leading-relaxed">
                        SSAFY × KakaoTech Bootcamp 공동 주최 AI 해커톤입니다.
                    </p>
                    <p className="text-[12px] text-slate-300">
                        © 2026 SSAFY × KakaoTech. All rights reserved.
                    </p>
                </div>
                <ScrollToTop />
            </div>
        </footer>
    );
}
