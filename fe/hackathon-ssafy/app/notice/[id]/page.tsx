import { notFound } from 'next/navigation';
import Link from 'next/link';
import { NoticeItemActions } from '../components/OperatorActions';
import { serverBaseUrl } from '@/lib/server-url';
import Footer from '@/app/components/Footer';
import { NoticeBadge } from '@/app/components/NoticeBadge';
import { MarkdownContent } from '@/app/components/MarkdownContent';
import { AttachmentList } from '@/app/components/AttachmentList';

interface FileAttachment {
    name: string;
    url: string;
    size: number;
    content_type: string;
}

interface NoticeDetail {
    id: number;
    title: string;
    is_pinned: boolean;
    content: string;
    files: FileAttachment[];
    created_by: { id: number; name: string };
    created_at: string;
    updated_at: string;
}

interface AdjacentNotice {
    id: number;
    title: string;
}

async function getNotice(id: string): Promise<NoticeDetail | null> {
    try {
        const res = await fetch(`${serverBaseUrl}/api/v1/notices/${id}`, {
            cache: 'no-store',
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

async function getAdjacentNotices(currentId: number): Promise<{
    prev: AdjacentNotice | null;
    next: AdjacentNotice | null;
}> {
    try {
        const res = await fetch(`${serverBaseUrl}/api/v1/notices/?page=1&size=100`, { cache: 'no-store' });
        if (!res.ok) return { prev: null, next: null };
        const data = await res.json();
        const items: AdjacentNotice[] = data.items ?? [];
        const idx = items.findIndex((n) => n.id === currentId);
        if (idx === -1) return { prev: null, next: null };
        return {
            prev: idx < items.length - 1 ? items[idx + 1] : null,
            next: idx > 0 ? items[idx - 1] : null,
        };
    } catch {
        return { prev: null, next: null };
    }
}

export default async function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [notice, adjacent] = await Promise.all([getNotice(id), getAdjacentNotices(Number(id))]);
    if (!notice) notFound();

    const formattedDate = new Date(notice.created_at).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });

    return (
        <>
            <main className="pt-20 bg-white grow">
                <div className="max-w-3xl w-full mx-auto px-6 pt-6 pb-16 md:py-16 flex flex-col">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/notice"
                            className="hidden md:inline-block text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
                        >
                            ← 공지사항 목록
                        </Link>
                        <NoticeItemActions noticeId={notice.id} redirectTo="/notice" />
                    </div>

                    {/* 중앙 정렬 헤더 */}
                    <header className="mt-4 md:mt-8 mb-10 text-center">
                        {notice.is_pinned && (
                            <div className="flex justify-center mb-3">
                                <NoticeBadge className="inline-block text-xs px-3 py-1">중요</NoticeBadge>
                            </div>
                        )}
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-4 break-keep">
                            {notice.title}
                        </h1>
                        <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
                            <span>{notice.created_by.name}</span>
                            <span>·</span>
                            <span>{formattedDate}</span>
                        </div>
                    </header>

                    <hr className="border-slate-100 mb-10" />

                    {/* 썸네일: 첨부파일 중 첫 번째 이미지 */}
                    {(() => {
                        const img = notice.files.find((f) => f.content_type.startsWith('image/'));
                        return img ? (
                            <div className="rounded-2xl overflow-hidden aspect-2/1 mb-10">
                                <img src={img.url} alt={notice.title} className="w-full h-full object-cover" />
                            </div>
                        ) : null;
                    })()}

                    {/* 본문 */}
                    <MarkdownContent content={notice.content} />

                    {/* 첨부 파일 */}
                    {notice.files.length > 0 && (
                        <div className="mt-10 pt-8 border-t border-slate-100">
                            <h2 className="text-sm font-semibold text-slate-500 mb-3">첨부 파일</h2>
                            <AttachmentList files={notice.files} />
                        </div>
                    )}

                    {/* 이전글 / 다음글 */}
                    {(adjacent.prev || adjacent.next) && (
                        <div className="mt-12 border-t border-slate-100 grid grid-cols-2">
                            {adjacent.prev ? (
                                <Link
                                    href={`/notice/${adjacent.prev.id}`}
                                    className="group flex items-center gap-4 py-5 pr-4 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-[#061E91] flex items-center justify-center shrink-0 transition-colors text-slate-500 group-hover:text-white text-lg">
                                        ‹
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-400 mb-0.5">이전 글</p>
                                        <p className="text-sm text-slate-800 font-semibold group-hover:text-[#061E91] line-clamp-2 break-keep transition-colors">
                                            {adjacent.prev.title}
                                        </p>
                                    </div>
                                </Link>
                            ) : (
                                <div />
                            )}
                            {adjacent.next ? (
                                <Link
                                    href={`/notice/${adjacent.next.id}`}
                                    className="group flex items-center justify-end gap-4 py-5 pl-4 transition-colors text-right"
                                >
                                    <div className="min-w-0">
                                        <p className="text-xs text-slate-400 mb-0.5">다음 글</p>
                                        <p className="text-sm text-slate-800 font-semibold group-hover:text-[#061E91] line-clamp-2 break-keep transition-colors">
                                            {adjacent.next.title}
                                        </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-[#061E91] flex items-center justify-center shrink-0 transition-colors text-slate-500 group-hover:text-white text-lg">
                                        ›
                                    </div>
                                </Link>
                            ) : (
                                <div />
                            )}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </>
    );
}
