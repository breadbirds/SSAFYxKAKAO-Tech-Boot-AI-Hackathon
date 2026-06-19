export const dynamic = 'force-dynamic';

import HeroSection from './components/HeroSection';
import NoticeSection, { type Notice } from './components/NoticeSection';
import StatusSection from './components/StatusSection';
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

function formatDate(iso: string): string {
    const d = new Date(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
}

async function getNotices(): Promise<Notice[]> {
    if (!serverBaseUrl) return [];
    try {
        const res = await fetch(`${serverBaseUrl}/api/v1/notices/?page=1&size=5`, {
            cache: 'no-store',
        });
        if (!res.ok) return [];
        const data: PagedResponse = await res.json();
        return (data.items ?? []).map((n) => ({
            id: n.id,
            title: n.title,
            date: formatDate(n.created_at),
            badge: n.is_pinned ? '중요' : undefined,
            thumbnail_url: n.thumbnail_url ?? n.files?.find((f) => f.content_type.startsWith('image/'))?.url ?? null,
        }));
    } catch {
        return [];
    }
}

export default async function Home() {
    const notices = await getNotices();
    return (
        <>
            <HeroSection headline={'AI Hackathon\n함께 더 넓은 세상으로'} ctaText="출품작 전시관 바로가기" ctaHref="/submit" />
            <main className="grow bg-[#00001E]">
                <StatusSection deadline="2026-06-14T08:30:00+09:00" />
                <div id="scrollbar-light-start" />
                <NoticeSection notices={notices} />
                <ScheduleSection />

                <div className="hidden sm:block">
                    <BenefitsSection />
                </div>

                <LocationSection />

                <Footer />
            </main>
        </>
    );
}
