import Link from 'next/link';
import Image from 'next/image';
import Footer from '@/app/components/Footer';
import { LikeButton } from './LikeButton';
import SubmitButton from '@/app/components/SubmitButton';
import { SubmissionEditLink } from './components/SubmissionActions';

interface SubmissionFile {
    name: string;
    url: string;
    size: number;
    content_type: string;
}

interface SubmissionItem {
    id: number;
    title: string;
    team_name: string;
    thumbnail_url: string | null;
    files: SubmissionFile[];
    submitted_by: { id: number; name: string };
    created_at: string;
}

interface PagedResponse {
    items: SubmissionItem[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

const MOCK_SUBMISSIONS: PagedResponse = {
    items: [
        {
            id: 1,
            title: 'AI 기반 일정 관리 서비스',
            team_name: '팀 클로드',
            thumbnail_url: null,
            files: [],
            submitted_by: { id: 1, name: '김철수' },
            created_at: '2026-05-01T09:00:00+09:00',
        },
        {
            id: 2,
            title: '카카오 API 활용 맛집 추천 앱',
            team_name: '팀 맛있다',
            thumbnail_url: null,
            files: [],
            submitted_by: { id: 2, name: '이영희' },
            created_at: '2026-05-02T10:00:00+09:00',
        },
        {
            id: 3,
            title: '실시간 협업 코드 에디터',
            team_name: '팀 코딩왕',
            thumbnail_url: null,
            files: [],
            submitted_by: { id: 3, name: '박민준' },
            created_at: '2026-05-03T11:00:00+09:00',
        },
    ],
    total: 3,
    page: 1,
    size: 12,
    pages: 1,
};

async function getSubmissions(page: number): Promise<PagedResponse> {
    const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
    try {
        const res = await fetch(`${baseUrl}/api/v1/submissions/?page=${page}&size=12`, { cache: 'no-store' });
        console.log('[submit] status:', res.status);
        if (!res.ok) return MOCK_SUBMISSIONS;
        const data: PagedResponse = await res.json();
        return data;
    } catch (e) {
        console.error('[submit] fetch error:', e);
        return MOCK_SUBMISSIONS;
    }
}

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
    const { page: pageParam } = await searchParams;
    const page = Math.max(1, Number(pageParam) || 1);
    const data = await getSubmissions(page);

    return (
        <>
            <main className="min-h-screen bg-white pt-20">
                {/* Hero */}
                <section className="bg-white border-b border-slate-100 py-10 sm:py-16">
                    <div className="site-container flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                        <div className="min-w-0">
                            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2 sm:mb-3">출품작 제출</h1>
                            <p className="text-slate-500 text-base sm:text-lg">팀의 결과물을 제출하고 확인하세요</p>
                        </div>
                        <SubmitButton
                            href="/submit/new"
                            className="w-full sm:w-auto shrink-0 px-5 py-2.5 text-sm"
                        >
                            + 제출하기
                        </SubmitButton>
                    </div>
                </section>

                {/* Grid */}
                <section className="pt-6 pb-24 sm:pt-16 sm:pb-24">
                    <div className="site-container">
                        {data.items.length === 0 ? (
                            <p className="text-center text-slate-400 py-24 text-lg">제출된 출품작이 없습니다.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9">
                                {data.items.map((item) => {
                                    const imgUrl =
                                        item.thumbnail_url ??
                                        item.files.find((f) => f.content_type.startsWith('image/'))?.url ??
                                        null;
                                    return (
                                        <div
                                            key={item.id}
                                            className="group flex flex-col p-3 -m-3 rounded-2xl transition-colors hover:bg-slate-50"
                                        >
                                            <div className="flex sm:flex-col gap-4 sm:gap-0">
                                                {/* 텍스트 — 모바일:왼쪽 / 데스크톱:아래 */}
                                                <div className="flex-1 min-w-0 order-1 sm:order-2 sm:px-2">
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <p className="text-xs sm:text-sm text-slate-400">
                                                            팀 {item.team_name}
                                                        </p>
                                                        <span className="hidden sm:block">
                                                            <LikeButton submissionId={item.id} />
                                                        </span>
                                                    </div>
                                                    <Link href={`/submit/${item.id}`} className="block">
                                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2">
                                                            {item.title}
                                                        </h3>
                                                    </Link>
                                                    <div className="flex justify-end mt-1">
                                                        <SubmissionEditLink
                                                            submissionId={item.id}
                                                            submittedById={item.submitted_by.id}
                                                        />
                                                    </div>
                                                </div>
                                                {/* 썸네일 — 모바일:오른쪽 / 데스크톱:위 */}
                                                <Link
                                                    href={`/submit/${item.id}`}
                                                    className="relative order-2 sm:order-1 w-32 h-24 sm:w-full sm:h-auto sm:aspect-364/218 rounded-xl sm:rounded-2xl overflow-hidden sm:mb-4 shrink-0 block"
                                                >
                                                    {imgUrl ? (
                                                        <Image
                                                            src={imgUrl}
                                                            alt={item.title}
                                                            fill
                                                            className="object-cover"
                                                            sizes="(max-width: 640px) 128px, (max-width: 1024px) calc(50vw - 3rem), calc(33vw - 3rem)"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-linear-to-br from-blue-200 to-sky-300 flex items-center justify-center">
                                                            <img
                                                                src="/favicon-2.png"
                                                                alt=""
                                                                className="w-8 sm:w-24 h-8 sm:h-24 object-contain"
                                                            />
                                                        </div>
                                                    )}
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Pagination */}
                        {data.pages >= 1 && (
                            <div className="flex justify-center items-center gap-1.5 mt-14">
                                {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                                    <Link
                                        key={p}
                                        href={`/submit?page=${p}`}
                                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                                            p === page
                                                ? 'bg-blue-100 text-blue-600'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {p}
                                    </Link>
                                ))}
                                {page < data.pages && (
                                    <Link
                                        href={`/submit?page=${page + 1}`}
                                        className="w-9 h-9 rounded-lg flex items-center justify-center text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                                    >
                                        ›
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
