import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { SubmissionActions } from '../components/SubmissionActions';
import { LikeButton } from '../LikeButton';
import Footer from '@/app/components/Footer';
import { MarkdownContent } from '@/app/components/MarkdownContent';
import { AttachmentList } from '@/app/components/AttachmentList';
import { PdfViewer } from '@/app/components/PdfViewer';
import { ZoomableImage } from '@/app/components/ZoomableImage';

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
    github_url: string | null;
    youtube_url: string | null;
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

function extractYouTubeId(url: string): string | null {
    try {
        const u = new URL(url);
        if (u.hostname === 'youtu.be') return u.pathname.slice(1).split('?')[0];
        if (u.hostname.includes('youtube.com')) {
            if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2];
            if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2];
            return u.searchParams.get('v');
        }
    } catch {}
    return null;
}

async function getSubmission(id: string): Promise<SubmissionDetail | null> {
    const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
    try {
        const res = await fetch(`${baseUrl}/api/v1/submissions/${id}`, {
            cache: 'no-store',
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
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


export default async function SubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [submission, adjacent] = await Promise.all([getSubmission(id), getAdjacentSubmissions(Number(id))]);
    if (!submission) notFound();

    // 썸네일로 쓰인 파일은 첨부 파일 목록에서 제외하고, 절대 URL로 변환
    const attachmentFiles = submission.files
        .filter((f) => f.url !== submission.thumbnail_url)
        .map((file) => ({
            ...file,
            url: file.url.startsWith('http') ? file.url : `${process.env.NEXT_PUBLIC_API_URL}${file.url}`,
        }));
    // PDF는 본문에 뷰어로 임베드하므로 첨부 파일 목록에서는 제외
    const presentationFile = attachmentFiles.find((f) => f.content_type === 'application/pdf') ?? null;
    const otherFiles = attachmentFiles.filter((f) => f !== presentationFile);

    return (
        <>
            <main className="pt-20 bg-white grow">
                <div className="max-w-3xl w-full mx-auto px-6 pt-6 pb-16 md:py-16 flex flex-col">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/submit"
                            className="hidden md:inline-block text-sm text-slate-500 px-4 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
                        >
                            ← 출품작 목록
                        </Link>
                        <SubmissionActions
                            submissionId={submission.id}
                            redirectTo="/submit"
                        />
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

                    {/* 썸네일: thumbnail_url 없으면 표시하지 않음 (기본 이미지는 목록 카드에서만 사용) */}
                    {submission.thumbnail_url && (
                        <div className="rounded-2xl overflow-hidden aspect-2/1 mb-10">
                            <ZoomableImage
                                src={submission.thumbnail_url}
                                alt={submission.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {/* YouTube 임베드 */}
                    {submission.youtube_url && (() => {
                        const videoId = extractYouTubeId(submission.youtube_url);
                        return videoId ? (
                            <div className="mb-10">
                                <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                                    <iframe
                                        className="absolute inset-0 w-full h-full rounded-2xl"
                                        src={`https://www.youtube.com/embed/${videoId}`}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            </div>
                        ) : null;
                    })()}

                    {/* 발표자료 PDF 뷰어 */}
                    {presentationFile && (
                        <div className="mb-10">
                            <PdfViewer url={presentationFile.url} name={presentationFile.name} />
                        </div>
                    )}

                    {/* 설명 */}
                    {submission.description && (
                        <div className="mb-10">
                            <MarkdownContent content={submission.description} />
                        </div>
                    )}

                    {/* 서비스 URL + 추가 링크 + 첨부 파일 */}
                    {(submission.service_url || submission.github_url || submission.youtube_url || otherFiles.length > 0) && (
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
                                        <div className="ml-4 shrink-0 p-2 rounded-lg text-slate-400 group-hover:text-blue-600 transition-colors">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                                <polyline points="15 3 21 3 21 9" />
                                                <line x1="10" y1="14" x2="21" y2="3" />
                                            </svg>
                                        </div>
                                    </a>
                                </div>
                            )}
                            {(submission.github_url || submission.youtube_url) && (
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-700 mb-4">추가 링크</h2>
                                    <div className="rounded-xl border border-slate-100 divide-y divide-slate-100">
                                        {submission.github_url && (
                                            <a
                                                href={submission.github_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
                                            >
                                                <Image src="/logos/Github.png" alt="GitHub" width={22} height={22} className="shrink-0" />
                                                <span className="text-sm font-medium text-slate-600 w-16 shrink-0">GitHub</span>
                                                <span className="text-sm text-slate-500 group-hover:text-blue-600 truncate transition-colors">
                                                    {submission.github_url}
                                                </span>
                                                <svg className="ml-auto shrink-0 text-slate-300 group-hover:text-blue-500 transition-colors" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                                    <polyline points="15 3 21 3 21 9" />
                                                    <line x1="10" y1="14" x2="21" y2="3" />
                                                </svg>
                                            </a>
                                        )}
                                        {submission.youtube_url && (
                                            <a
                                                href={submission.youtube_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group"
                                            >
                                                <img src="/logos/youtube.svg" alt="YouTube" width={22} height={22} className="shrink-0" />
                                                <span className="text-sm font-medium text-slate-600 w-16 shrink-0">YouTube</span>
                                                <span className="text-sm text-slate-500 group-hover:text-blue-600 truncate transition-colors">
                                                    {submission.youtube_url}
                                                </span>
                                                <svg className="ml-auto shrink-0 text-slate-300 group-hover:text-blue-500 transition-colors" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                                    <polyline points="15 3 21 3 21 9" />
                                                    <line x1="10" y1="14" x2="21" y2="3" />
                                                </svg>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                            {otherFiles.length > 0 && (
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-700 mb-4">첨부 파일</h2>
                                    <AttachmentList files={otherFiles} />
                                </div>
                            )}
                        </div>
                    )}

                    {/* 이전글 / 다음글 */}
                    {(adjacent.prev || adjacent.next) && (
                        <div className="mt-12 border-t border-slate-100 grid grid-cols-2">
                            {adjacent.prev ? (
                                <Link
                                    href={`/submit/${adjacent.prev.id}`}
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
                                    href={`/submit/${adjacent.next.id}`}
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
