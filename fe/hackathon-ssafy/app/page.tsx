export const dynamic = 'force-dynamic';

import HeroSection from './components/HeroSection';
import NoticeSection, { type Notice } from './components/NoticeSection';
import StatusSection from './components/StatusSection';
import OrganizersSection from './components/OrganizersSection';
import BenefitsSection from './components/BenefitsSection';
import LocationSection from './components/LocationSection';
import ScheduleSection from './components/ScheduleSection';
import Footer from './components/Footer';
import { serverBaseUrl } from '@/lib/server-url';

interface NoticeFile {
    content_type: string;
    url: string;
}

interface NoticeItem {
    id: number;
    title: string;
    is_pinned: boolean;
    created_at: string;
    thumbnail_url?: string | null;
    files: NoticeFile[];
}

interface PagedResponse {
    items: NoticeItem[];
}

const MOCK_NOTICES: Notice[] = [
    { id: 1, date: '05.18', title: '[공지] 킥오프 라이브 — 06.27 09:00 KST 송출 안내', badge: '중요' },
    { id: 2, date: '05.22', title: '[안내] 출제 트랙 v1.2 — Multimodal Agent 트랙 신설' },
    { id: 3, date: '05.25', title: '[안내] 참가 신청서 첨부 양식 변경 — PDF 포트폴리오 권장' },
    { id: 4, date: '05.27', title: '[안내] 법적 동의서(데이터셋 이용 약관) 제출 마감 안내' },
    { id: 5, date: '06.01', title: '[안내] 참가자 굿즈 디자인 공개 — 스티커팩 · 후드 · ID 카드' },
];

function formatDate(iso: string): string {
    const d = new Date(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
}

async function getNotices(): Promise<Notice[]> {
    if (!serverBaseUrl) return MOCK_NOTICES;
    try {
        const res = await fetch(`${serverBaseUrl}/api/v1/notices/?page=1&size=5`, {
            cache: 'no-store',
        });
        if (!res.ok) return MOCK_NOTICES;
        const data: PagedResponse = await res.json();
        if (!data.items?.length) return MOCK_NOTICES;
        return data.items.map((n) => ({
            id: n.id,
            title: n.title,
            date: formatDate(n.created_at),
            badge: n.is_pinned ? '중요' : undefined,
            thumbnail_url: n.thumbnail_url ?? n.files?.find((f) => f.content_type.startsWith('image/'))?.url ?? null,
        }));
    } catch {
        return MOCK_NOTICES;
    }
}

export default async function Home() {
    const notices = await getNotices();
    return (
        <>
            <HeroSection headline={'AI Hackathon\n함께 더 넓은 세상으로'} ctaText="출품작 제출하기" ctaHref="/submit" />
            <main className="grow bg-[#00001E]">
                <StatusSection deadline="2026-06-14T08:30:00+09:00" />
                <div id="scrollbar-light-start" />
                <NoticeSection notices={notices} />
                <ScheduleSection />

                <div className="hidden sm:block">
                    <BenefitsSection />
                </div>

                <div className="hidden sm:block">
                    <LocationSection />
                </div>

                <div className="hidden sm:block">
                    <OrganizersSection />
                </div>

                <Footer />
            </main>
        </>
    );
}
