import Link from 'next/link';
import Image from 'next/image';
import { NoticeWriteButton, NoticeItemActions } from './components/OperatorActions';
import { serverBaseUrl } from '@/lib/server-url';
import Footer from '@/app/components/Footer';
import { NoticeBadge } from '@/app/components/NoticeBadge';

interface NoticeFile {
    name: string;
    url: string;
    size: number;
    content_type: string;
}

interface NoticeItem {
    id: number;
    title: string;
    is_pinned: boolean;
    thumbnail_url: string | null;
    files: NoticeFile[];
    created_by: { id: number; name: string };
    created_at: string;
}

interface PagedResponse {
    items: NoticeItem[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

const MOCK_NOTICES: PagedResponse = {
    items: [
        {
            id: 1,
            title: '해커톤 일정 및 장소 안내',
            is_pinned: true,
            thumbnail_url: null,
            files: [],
            created_by: { id: 1, name: '운영진' },
            created_at: '2026-05-01T09:00:00+09:00',
        },
        {
            id: 2,
            title: '출품작 제출 가이드라인 공지',
            is_pinned: false,
            thumbnail_url: null,
            files: [],
            created_by: { id: 1, name: '운영진' },
            created_at: '2026-05-02T14:00:00+09:00',
        },
        {
            id: 3,
            title: '개발 환경 및 사용 가능한 AWS 리소스 안내',
            is_pinned: false,
            thumbnail_url: null,
            files: [],
            created_by: { id: 1, name: '운영진' },
            created_at: '2026-05-03T10:00:00+09:00',
        },
    ],
    total: 3,
    page: 1,
    size: 12,
    pages: 1,
};

async function getNotices(page: number): Promise<PagedResponse> {
    try {
        const res = await fetch(`${serverBaseUrl}/api/v1/notices/?page=${page}&size=12`, { cache: 'no-store' });
        if (!res.ok) return MOCK_NOTICES;
        const data: PagedResponse = await res.json();
        return data.items.length > 0 ? data : MOCK_NOTICES;
    } catch {
        return MOCK_NOTICES;
    }
}

export default async function NoticePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
    const { page: pageParam } = await searchParams;
    const page = Math.max(1, Number(pageParam) || 1);
    const data = await getNotices(page);

    return (
        <>
            <main className="min-h-screen bg-white pt-20">
                {/* Hero */}
                <section className="bg-white border-b border-slate-100 py-10 sm:py-16">
                    <div className="site-container flex items-end justify-between gap-4">
                        <div className="min-w-0">
                            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2 sm:mb-3">공지사항</h1>
                            <p className="text-slate-500 text-base sm:text-lg">해커톤 관련 공지를 확인하세요</p>
                        </div>
                        <NoticeWriteButton />
                    </div>
                </section>

                {/* Grid */}
                <section className="pt-10 pb-24 sm:pt-16 sm:pb-24">
                    <div className="site-container">
                        {data.items.length === 0 ? (
                            <p className="text-center text-slate-400 py-24 text-lg">등록된 공지사항이 없습니다.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9">
                                {data.items.map((notice) => {
                                    const imgUrl =
                                        notice.thumbnail_url ??
                                        notice.files.find((f) => f.content_type.startsWith('image/'))?.url ??
                                        null;
                                    return (
                                        <div
                                            key={notice.id}
                                            className="group flex flex-col p-3 -m-3 rounded-2xl transition-colors hover:bg-slate-50"
                                        >
                                            <Link
                                                href={`/notice/${notice.id}`}
                                                className="flex sm:flex-col gap-4 sm:gap-0"
                                            >
                                                {/* 텍스트 — 모바일:왼쪽 / 데스크톱:아래 */}
                                                <div className="flex-1 min-w-0 order-1 sm:order-2 sm:px-2 sm:mb-2">
                                                    <div className="flex items-center justify-between gap-2 mb-1 sm:mb-1.5">
                                                        <p className="text-xs sm:text-sm text-slate-400">
                                                            {new Date(notice.created_at).toLocaleDateString('ko-KR')} ·{' '}
                                                            {notice.created_by.name}
                                                        </p>
                                                        {notice.is_pinned && (
                                                            <NoticeBadge className="text-xs px-2 py-0.5 shrink-0">
                                                                중요
                                                            </NoticeBadge>
                                                        )}
                                                    </div>
                                                    <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2">
                                                        {notice.title}
                                                    </h3>
                                                </div>
                                                {/* 썸네일 — 모바일:오른쪽 / 데스크톱:위 */}
                                                <div className="relative order-2 sm:order-1 w-32 h-24 sm:w-full sm:h-auto sm:aspect-364/218 rounded-xl sm:rounded-2xl overflow-hidden sm:mb-4 shrink-0">
                                                    {imgUrl ? (
                                                        <Image
                                                            src={imgUrl}
                                                            alt={notice.title}
                                                            fill
                                                            className="object-cover"
                                                            sizes="(max-width: 640px) 128px, (max-width: 1024px) calc(50vw - 3rem), calc(33vw - 3rem)"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-linear-to-br from-blue-200 to-sky-300 flex items-center justify-center">
                                                            <img
                                                                src="/favicon-1.png"
                                                                alt=""
                                                                className="w-8 sm:w-24 h-8 sm:h-24 object-contain"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </Link>
                                            <div className="flex justify-end px-2">
                                                <NoticeItemActions noticeId={notice.id} redirectTo="/notice" showDelete={false} />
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
                                        href={`/notice?page=${p}`}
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
                                        href={`/notice?page=${page + 1}`}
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
