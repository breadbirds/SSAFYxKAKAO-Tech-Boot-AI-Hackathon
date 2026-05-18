import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SubmissionActions } from '../components/SubmissionActions';
import { LikeButton } from '../LikeButton';
import Footer from '@/app/components/Footer';
import { MarkdownContent } from '@/app/components/MarkdownContent';

interface FileAttachment {
    name: string;
    url: string;
    size: number;
    content_type: string;
}

interface SubmissionDetail {
    id: number;
    title: string;
    team_name: string;
    description: string | null;
    service_url: string | null;
    thumbnail_url: string | null;
    submitted_by: { id: number; name: string };
    files: FileAttachment[];
    created_at: string;
    updated_at: string;
}

interface AdjacentSubmission {
    id: number;
    title: string;
}

async function getSubmission(id: string): Promise<SubmissionDetail | null> {
    const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(`${baseUrl}/api/v1/submissions/${id}`, {
        cache: 'no-store',
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('제출물을 불러오지 못했습니다.');
    return res.json();
}

async function getAdjacentSubmissions(currentId: number): Promise<{
    prev: AdjacentSubmission | null;
    next: AdjacentSubmission | null;
}> {
    const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
    try {
        const res = await fetch(`${baseUrl}/api/v1/submissions/?page=1&size=100`, { cache: 'no-store' });
        if (!res.ok) return { prev: null, next: null };
        const data = await res.json();
        const items: AdjacentSubmission[] = data.items ?? [];
        const idx = items.findIndex((s) => s.id === currentId);
        if (idx === -1) return { prev: null, next: null };
        return {
            prev: idx < items.length - 1 ? items[idx + 1] : null,
            next: idx > 0 ? items[idx - 1] : null,
        };
    } catch {
        return { prev: null, next: null };
    }
}

function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export default async function SubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [submission, adjacent] = await Promise.all([getSubmission(id), getAdjacentSubmissions(Number(id))]);
    if (!submission) notFound();

    return (
        <>
            <main className="pt-20 bg-white grow flex flex-col">
                <div className="max-w-3xl w-full mx-auto px-6 pt-6 pb-16 md:py-16 flex flex-col grow">
                    <div>
                        <Link
                            href="/submit"
                            className="hidden md:inline-block text-sm text-slate-500 px-4 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
                        >
                            ← 출품작 목록
                        </Link>
                    </div>

                    {/* 중앙 정렬 헤더 */}
                    <header className="mt-4 md:mt-8 mb-10 text-center">
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-4 break-keep">
                            {submission.title}
                        </h1>
                        <div className="flex flex-col items-center gap-1 text-sm text-slate-400 mb-3">
                            <span>팀 {submission.team_name}</span>
                        </div>
                        <div className="flex justify-center">
                            <LikeButton submissionId={submission.id} showCount />
                        </div>
                    </header>

                    <hr className="border-slate-100 mb-10" />

                    {/* 썸네일: 첨부파일 중 첫 번째 이미지 */}
                    {(() => {
                        const img = submission.files.find((f) => f.content_type.startsWith('image/'));
                        return img ? (
                            <div className="rounded-2xl overflow-hidden aspect-2/1 mb-10">
                                <img src={img.url} alt={submission.title} className="w-full h-full object-cover" />
                            </div>
                        ) : null;
                    })()}

                    {/* 설명 */}
                    {submission.description && (
                        <div className="mb-10">
                            <MarkdownContent content={submission.description} />
                        </div>
                    )}

                    {/* 서비스 URL + 첨부 파일 */}
                    {(submission.service_url || submission.files.length > 0) && (
                        <div className="border-t border-slate-100 pt-8 space-y-8">
                            {submission.service_url && (
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-700 mb-4">서비스 URL</h2>
                                    <a
                                        href={submission.service_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-xl transition-colors group"
                                    >
                                        <span className="text-sm text-slate-700 group-hover:text-blue-600 truncate transition-colors">
                                            {submission.service_url}
                                        </span>
                                    </a>
                                </div>
                            )}
                            {submission.files.length > 0 && (
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-700 mb-4">첨부 파일</h2>
                                    <ul className="space-y-2">
                                        {submission.files.map((file, i) => {
                                            const fileUrl = file.url.startsWith('http')
                                                ? file.url
                                                : `${process.env.NEXT_PUBLIC_API_URL}${file.url}`;
                                            return (
                                                <li key={i}>
                                                    <a
                                                        href={fileUrl}
                                                        download={file.name}
                                                        className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-xl transition-colors group"
                                                    >
                                                        <span className="text-sm text-slate-700 group-hover:text-blue-600 truncate transition-colors">
                                                            {file.name}
                                                        </span>
                                                        <div className="flex items-center gap-2 ml-4 shrink-0">
                                                            <span className="text-xs text-slate-400">{formatFileSize(file.size)}</span>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-hover:text-blue-600 transition-colors">
                                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                                            </svg>
                                                        </div>
                                                    </a>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 수정 / 삭제 */}
                    <div className="flex justify-end mt-8 pt-6 border-t border-slate-100">
                        <SubmissionActions
                            submissionId={submission.id}
                            submittedById={submission.submitted_by.id}
                            redirectTo="/submit"
                        />
                    </div>

                    {/* 이전글 / 다음글 */}
                    {(adjacent.prev || adjacent.next) && (
                        <div className="mt-auto pt-10 grid grid-cols-2 gap-4">
                            {adjacent.prev ? (
                                <Link
                                    href={`/submit/${adjacent.prev.id}`}
                                    className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all"
                                >
                                    <p className="text-xs text-slate-400 mb-1">이전 글</p>
                                    <p className="text-sm text-slate-700 font-medium group-hover:text-blue-600 line-clamp-2">
                                        {adjacent.prev.title}
                                    </p>
                                </Link>
                            ) : (
                                <div />
                            )}
                            {adjacent.next ? (
                                <Link
                                    href={`/submit/${adjacent.next.id}`}
                                    className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-right"
                                >
                                    <p className="text-xs text-slate-400 mb-1">다음 글</p>
                                    <p className="text-sm text-slate-700 font-medium group-hover:text-blue-600 line-clamp-2">
                                        {adjacent.next.title}
                                    </p>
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
