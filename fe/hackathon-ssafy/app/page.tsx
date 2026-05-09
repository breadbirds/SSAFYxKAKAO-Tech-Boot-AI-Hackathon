import Link from 'next/link';
import Image from 'next/image';
import HeroSection from './components/HeroSection';
import NoticeSection, { type Notice } from './components/NoticeSection';
import { serverBaseUrl } from '@/lib/server-url';

interface NoticeItem {
    id: number;
    title: string;
    is_pinned: boolean;
    created_at: string;
}

interface PagedResponse {
    items: NoticeItem[];
}

const MOCK_NOTICES: Notice[] = [
    { date: '05.18', title: '킥오프 라이브 — 06.27 09:00 KST 송출 안내', badge: '필독' },
    { date: '05.22', title: '출제 트랙 v1.2 — Multimodal Agent 트랙 신설' },
    { date: '05.25', title: '참가 신청서 첨부 양식 변경 — PDF 포트폴리오 권장' },
    { date: '05.27', title: '법적 동의서(데이터셋 이용 약관) 제출 마감 안내' },
    { date: '06.01', title: '참가자 굿즈 디자인 공개 — 스티커팩 · 후드 · ID 카드' },
];

function formatDate(iso: string): string {
    const d = new Date(iso);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${mm}.${dd}`;
}

async function getNotices(): Promise<Notice[]> {
    if (!serverBaseUrl) {
        console.warn('[getNotices] serverBaseUrl is empty, using mock data');
        return MOCK_NOTICES;
    }
    try {
        const url = `${serverBaseUrl}/api/v1/notices/?page=1&size=5`;
        console.log('[getNotices] fetching', url);
        const res = await fetch(url, { next: { revalidate: 60 } });
        console.log('[getNotices] status', res.status);
        if (!res.ok) return MOCK_NOTICES;
        const data: PagedResponse = await res.json();
        if (!data.items?.length) return MOCK_NOTICES;
        return data.items.map((n) => ({
            title: n.title,
            date: formatDate(n.created_at),
            badge: n.is_pinned ? '필독' : undefined,
        }));
    } catch (e) {
        console.error('[getNotices] error:', e);
        return MOCK_NOTICES;
    }
}

const stats = [
    { value: '100+', label: '참가팀' },
    { value: '300+', label: '참가자' },
    { value: '48H', label: '해커톤 시간' },
    { value: '3', label: '시상 부문' },
];

const schedule = [
    {
        date: 'D-30',
        title: '참가 신청 마감',
        desc: '팀 구성 및 참가 신청서 제출',
        done: false,
    },
    {
        date: 'D-7',
        title: '사전 OT',
        desc: '주제 공개 및 규칙 안내, 개발 환경 점검',
        done: false,
    },
    {
        date: 'D-Day',
        title: '해커톤 시작',
        desc: '48시간 집중 개발 시작',
        done: false,
    },
    {
        date: 'D+2',
        title: '산출물 제출 & 발표',
        desc: '최종 결과물 제출 및 심사위원 발표',
        done: false,
    },
    {
        date: 'D+2',
        title: '시상식',
        desc: '최우수상·우수상·장려상 시상',
        done: false,
    },
];

const features = [
    {
        icon: '💡',
        title: '혁신적인 아이디어',
        desc: '실생활 문제를 해결하는 창의적인 기술 솔루션을 개발하세요.',
    },
    {
        icon: '🤝',
        title: '전문가 멘토링',
        desc: 'SSAFY와 KakaoTech 현직 개발자들의 실시간 멘토링을 받을 수 있습니다.',
    },
    {
        icon: '🏆',
        title: '풍성한 시상',
        desc: '최우수팀에게는 상금과 함께 채용 연계 혜택이 제공됩니다.',
    },
    {
        icon: '🚀',
        title: '인프라 지원',
        desc: 'AWS·카카오 클라우드 크레딧 및 개발 도구를 무상으로 지원합니다.',
    },
];

export default async function Home() {
    const notices = await getNotices();
    return (
        <>
            <HeroSection
                headline={'AI HACKATHON\n 함께 더 넓은 세상으로'}
                subtext="48시간 집중 개발 · 판교 · 2026.06"
                ctaText="지금 신청하기"
                ctaHref="/submit"
            />
            <main className="pt-20">
                <NoticeSection notices={notices} />

                {/* Stats */}
                <section className="bg-slate-50 py-16 px-25">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((s) => (
                            <div key={s.label} className="text-center">
                                <div className="text-4xl font-extrabold text-blue-600 mb-1">{s.value}</div>
                                <div className="text-sm text-slate-500 font-medium">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Features */}
                <section className="bg-white py-16 px-25">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">왜 이 해커톤인가요?</h2>
                        <p className="text-slate-500 text-lg max-w-xl mx-auto">
                            SSAFY와 KakaoTech가 함께 만드는 특별한 개발자 경험
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((f) => (
                            <div
                                key={f.title}
                                className="p-6 rounded-2xl bg-slate-50 hover:bg-blue-50 hover:shadow-md transition-all group"
                            >
                                <div className="text-4xl mb-4">{f.icon}</div>
                                <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                                    {f.title}
                                </h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Schedule */}
                <section className="bg-slate-50 py-16 px-25">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">진행 일정</h2>
                        <p className="text-slate-500 text-lg">해커톤 주요 일정을 확인하세요</p>
                    </div>
                    <div className="relative">
                        {/* Line */}
                        <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-200 md:left-1/2" />
                        <div className="space-y-10">
                            {schedule.map((item, i) => (
                                <div
                                    key={i}
                                    className={`relative flex items-start gap-6 md:gap-0 ${
                                        i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                                    }`}
                                >
                                    {/* Dot */}
                                    <div className="absolute left-6 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow md:left-1/2" />
                                    {/* Card */}
                                    <div
                                        className={`ml-12 md:ml-0 w-full md:w-5/12 ${
                                            i % 2 === 0 ? 'md:pr-12' : 'md:pl-12'
                                        }`}
                                    >
                                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                                {item.date}
                                            </span>
                                            <h3 className="text-base font-bold text-slate-900 mt-3 mb-1">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-slate-500">{item.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Organizers */}
                <section className="bg-white py-16 px-25 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">주최 기관</h2>
                    <p className="text-slate-500 text-lg mb-16">국내 최고의 IT 교육·기술 기관이 함께합니다</p>
                    <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
                        {/* SSAFY card */}
                        <div className="w-full max-w-xs p-8 rounded-3xl border-2 border-blue-100 bg-blue-50 hover:border-blue-300 hover:shadow-lg transition-all">
                            <div className="text-5xl font-extrabold text-blue-600 mb-3">SSAFY</div>
                            <div className="text-sm font-medium text-blue-500 mb-4">Samsung SW Academy For Youth</div>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                삼성청년SW아카데미. 소프트웨어 역량을 갖춘 개발자를 양성하는 삼성의 교육 프로그램입니다.
                            </p>
                        </div>

                        <div className="text-3xl text-slate-300 font-light hidden sm:block">×</div>

                        {/* KakaoTech card */}
                        <div className="w-full max-w-xs p-8 rounded-3xl border-2 border-yellow-100 bg-yellow-50 hover:border-yellow-300 hover:shadow-lg transition-all">
                            <div className="text-5xl font-extrabold text-yellow-500 mb-3">Kakao</div>
                            <div className="text-sm font-medium text-yellow-600 mb-4">KakaoTech Bootcamp</div>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                카카오의 현직 엔지니어링 기술과 인프라를 활용한 실전형 IT 교육 프로그램입니다.
                            </p>
                        </div>
                    </div>
                </section>

                {/* CTA Banner */}
                <section className="bg-slate-950 py-16 px-25 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">지금 바로 참여하세요</h2>
                    <p className="text-slate-400 text-lg mb-10">공지사항을 확인하고 산출물을 제출하세요.</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/notice"
                            className="px-8 py-4 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-colors"
                        >
                            공지사항 확인
                        </Link>
                        <Link
                            href="/login"
                            className="px-8 py-4 rounded-full border border-slate-600 text-slate-300 font-semibold hover:bg-slate-800 transition-colors"
                        >
                            로그인
                        </Link>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-[#00001E] border-t border-[rgba(150,170,255,0.18)] py-10 px-25 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 font-mono text-[13px] tracking-[0.12em] uppercase">
                        <Image src="/favicon-4.png" alt="logo" width={20} height={20} className="shrink-0" />
                        <span className="text-[#3b5cff]">SSAFY</span>
                        <span className="text-[#e6ebff]">×</span>
                        <span className="text-[#FFF287]">Kakao Tech Bootcamp</span>
                    </div>
                    <div className="flex gap-9 font-mono text-[13px] tracking-[0.12em] uppercase text-[#8a93b8]">
                        <Link href="/notice" className="hover:text-[#e6ebff] transition-colors">공지사항</Link>
                        <Link href="/submit" className="hover:text-[#e6ebff] transition-colors">산출물 제출</Link>
                        <Link href="/login" className="hover:text-[#e6ebff] transition-colors">로그인</Link>
                    </div>
                </footer>
            </main>
        </>
    );
}
