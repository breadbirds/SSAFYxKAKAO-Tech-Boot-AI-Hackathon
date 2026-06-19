'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import api from '@/lib/axios';
import { MarkdownEditor } from '@/app/components/MarkdownEditor';
import Image from 'next/image';
import SubmitButton from '@/app/components/SubmitButton';
import { ConfirmDialog } from '@/app/components/ConfirmDialog';

interface FileAttachment {
    name: string;
    url: string;
    size: number;
    content_type: string;
}

function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export default function SubmissionEditPage() {
    const params = useParams();
    const id = params.id as string;
    const { data: user, isPending } = useAuth();
    const router = useRouter();
    const thumbnailInputRef = useRef<HTMLInputElement>(null);
    const presentationInputRef = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState('');
    const [teamName, setTeamName] = useState('');
    const [description, setDescription] = useState('');
    const [serviceUrl, setServiceUrl] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');

    const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
    const [thumbnailFileIndex, setThumbnailFileIndex] = useState<number>(-1);
    const [thumbnailRemoved, setThumbnailRemoved] = useState(false);
    const [newThumbnailFile, setNewThumbnailFile] = useState<File | null>(null);

    const [existingPresentation, setExistingPresentation] = useState<FileAttachment | null>(null);
    const [presentationIndex, setPresentationIndex] = useState<number>(-1);
    const [presentationRemoved, setPresentationRemoved] = useState(false);
    const [newPresentationFile, setNewPresentationFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

    function askConfirm(action: () => void) {
        setPendingAction(() => action);
        setConfirmOpen(true);
    }

    useEffect(() => {
        api.get(`/api/v1/submissions/${id}`).then(({ data }) => {
            setTitle(data.title);
            setTeamName(data.team_name);
            setDescription(data.description ?? '');
            setServiceUrl(data.service_url ?? '');
            setGithubUrl(data.github_url ?? '');
            setYoutubeUrl(data.youtube_url ?? '');
            const thumb: string | null = data.thumbnail_url ?? null;
            setThumbnailUrl(thumb);
            const files: FileAttachment[] = data.files ?? [];
            // 썸네일도 업로드 시 files 배열에 함께 저장되므로, thumbnail_url과 일치하는
            // 항목은 제외하고 나머지 중 첫 번째를 발표자료로 취급한다.
            setThumbnailFileIndex(files.findIndex((f) => f.url === thumb));
            const presentationEntryIndex = files.findIndex((f) => f.url !== thumb);
            setExistingPresentation(presentationEntryIndex === -1 ? null : files[presentationEntryIndex]);
            setPresentationIndex(presentationEntryIndex);
            setLoading(false);
        });
    }, [id]);

    useEffect(() => {
        if (!isPending && user?.role !== 'OPERATOR') router.replace(`/submit/${id}`);
    }, [isPending, user, router, id]);

    if (loading) return null;

    function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (file) {
            setNewThumbnailFile(file);
            setThumbnailRemoved(false);
        }
    }

    function removeThumbnail() {
        askConfirm(() => {
            if (newThumbnailFile) setNewThumbnailFile(null);
            else setThumbnailRemoved(true);
        });
    }

    function handlePresentationChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        e.target.value = '';
        if (file) {
            setNewPresentationFile(file);
            setPresentationRemoved(false);
        }
    }

    function removePresentation() {
        askConfirm(() => {
            if (newPresentationFile) setNewPresentationFile(null);
            else setPresentationRemoved(true);
        });
    }

    async function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            // 교체/삭제되는 기존 파일은 높은 인덱스부터 삭제해야 앞쪽 인덱스가 밀리지 않음
            const indicesToDelete: number[] = [];
            if (existingPresentation && presentationIndex !== -1 && (presentationRemoved || newPresentationFile)) {
                indicesToDelete.push(presentationIndex);
            }
            if (thumbnailFileIndex !== -1 && (thumbnailRemoved || newThumbnailFile)) {
                indicesToDelete.push(thumbnailFileIndex);
            }
            indicesToDelete.sort((a, b) => b - a);
            for (const index of indicesToDelete) {
                await api.delete(`/api/v1/submissions/${id}/files/${index}`);
            }

            if (newPresentationFile) {
                const formData = new FormData();
                formData.append('file', newPresentationFile);
                await api.post(`/api/v1/submissions/${id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
            }

            let thumbnailUrlToSave: string | null | undefined;
            if (newThumbnailFile) {
                const formData = new FormData();
                formData.append('file', newThumbnailFile);
                const { data: updated } = await api.post(`/api/v1/submissions/${id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
                thumbnailUrlToSave = updated.files[updated.files.length - 1].url;
            } else if (thumbnailRemoved) {
                thumbnailUrlToSave = null;
            }

            await api.put(
                `/api/v1/submissions/${id}`,
                {
                    title,
                    team_name: teamName,
                    description: description || null,
                    service_url: serviceUrl || null,
                    github_url: githubUrl || null,
                    youtube_url: youtubeUrl || null,
                    ...(thumbnailUrlToSave !== undefined ? { thumbnail_url: thumbnailUrlToSave } : {}),
                },
                { headers: { 'Idempotency-Key': crypto.randomUUID() } }
            );

            router.push(`/submit/${id}`);
        } catch (err: unknown) {
            const status = (err as { response?: { status: number } })?.response?.status;
            if (status === 401) setError('로그인이 필요합니다.');
            else if (status === 403) setError('수정 권한이 없습니다.');
            else setError('저장에 실패했습니다. 관리자에게 문의해주세요.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <main className="pt-20 min-h-screen bg-white">
                <div className="max-w-3xl mx-auto px-6 py-16">
                    <Link
                        href={`/submit/${id}`}
                        className="inline-block text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100 -ml-3 mb-6"
                    >
                        ← 출품작으로 돌아가기
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mb-8">출품작 수정</h1>
                    <form onSubmit={handleSubmit} onKeyDown={(e) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault(); }} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                제목 <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                maxLength={200}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="프로젝트 제목을 입력하세요"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className={`mt-1 text-xs text-right ${title.length > 180 ? 'text-red-400' : 'text-slate-400'}`}>
                                {title.length} / 200
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                팀 이름 <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                maxLength={50}
                                value={teamName}
                                onChange={(e) => setTeamName(e.target.value)}
                                placeholder="팀 이름을 입력하세요"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className={`mt-1 text-xs text-right ${teamName.length > 45 ? 'text-red-400' : 'text-slate-400'}`}>
                                {teamName.length} / 50
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                서비스 URL <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="url"
                                required
                                value={serviceUrl}
                                onChange={(e) => setServiceUrl(e.target.value)}
                                onBlur={() => {
                                    if (serviceUrl && !/^https?:\/\//i.test(serviceUrl)) {
                                        setServiceUrl(`https://${serviceUrl}`);
                                    }
                                }}
                                placeholder="https://your-service.com"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
                            <MarkdownEditor
                                value={description}
                                onChange={setDescription}
                                rows={12}
                                placeholder="프로젝트 설명을 입력하세요"
                            />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-medium text-slate-700">추가 링크</span>
                            </div>
                            <div className="rounded-xl border border-slate-200 divide-y divide-slate-200">
                                <div className="flex items-center">
                                    <div className="flex items-center gap-3 px-4 py-3 w-44 shrink-0">
                                        <Image src="/logos/Github.png" alt="GitHub" width={28} height={28} className="shrink-0" />
                                        <span className="text-sm font-medium text-slate-700">GitHub</span>
                                    </div>
                                    <div className="border-l border-slate-200 flex-1">
                                        <input
                                            type="url"
                                            value={githubUrl}
                                            onChange={(e) => setGithubUrl(e.target.value)}
                                            onBlur={() => {
                                                if (githubUrl && !/^https?:\/\//i.test(githubUrl)) {
                                                    setGithubUrl(`https://${githubUrl}`);
                                                }
                                            }}
                                            placeholder="https://github.com/your-repo"
                                            className="w-full px-4 py-3 text-slate-900 text-sm focus:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="flex items-center gap-3 px-4 py-3 w-44 shrink-0">
                                        <img src="/logos/youtube.svg" alt="YouTube" width={28} height={28} className="shrink-0" />
                                        <span className="text-sm font-medium text-slate-700">YouTube</span>
                                    </div>
                                    <div className="border-l border-slate-200 flex-1">
                                        <input
                                            type="url"
                                            value={youtubeUrl}
                                            onChange={(e) => setYoutubeUrl(e.target.value)}
                                            onBlur={() => {
                                                if (youtubeUrl && !/^https?:\/\//i.test(youtubeUrl)) {
                                                    setYoutubeUrl(`https://${youtubeUrl}`);
                                                }
                                            }}
                                            placeholder="https://youtube.com/watch?v=..."
                                            className="w-full px-4 py-3 text-slate-900 text-sm focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-medium text-slate-700">파일 첨부</span>
                            </div>
                            <div className="rounded-xl border border-slate-200 divide-y divide-slate-200">
                                <div className="flex items-center">
                                    <div className="flex items-center gap-3 px-4 py-3 w-44 shrink-0">
                                        <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-500">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="M21 15l-5-5L5 21" />
                                            </svg>
                                        </span>
                                        <span className="text-sm font-medium text-slate-700">썸네일</span>
                                    </div>
                                    <div className="border-l border-slate-200 flex-1 px-4 py-2.5 flex items-center justify-between gap-3 min-w-0">
                                        {newThumbnailFile ? (
                                            <>
                                                <span className="text-sm text-slate-700 truncate">{newThumbnailFile.name}</span>
                                                <button
                                                    type="button"
                                                    onClick={removeThumbnail}
                                                    className="text-xs font-medium text-slate-400 hover:text-red-500 shrink-0"
                                                >
                                                    삭제
                                                </button>
                                            </>
                                        ) : thumbnailUrl && !thumbnailRemoved ? (
                                            <>
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <Image
                                                        src={thumbnailUrl}
                                                        alt="썸네일"
                                                        width={32}
                                                        height={32}
                                                        className="rounded object-cover shrink-0"
                                                    />
                                                    <span className="text-sm text-slate-700 truncate">{thumbnailUrl.split('/').pop()}</span>
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => thumbnailInputRef.current?.click()}
                                                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                                                    >
                                                        변경
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={removeThumbnail}
                                                        className="text-xs font-medium text-slate-400 hover:text-red-500"
                                                    >
                                                        삭제
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-sm text-slate-400 truncate">이미지를 선택하세요</span>
                                                <button
                                                    type="button"
                                                    onClick={() => thumbnailInputRef.current?.click()}
                                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 shrink-0"
                                                >
                                                    파일 선택
                                                </button>
                                            </>
                                        )}
                                        <input
                                            ref={thumbnailInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleThumbnailChange}
                                            className="hidden"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="flex items-center gap-3 px-4 py-3 w-44 shrink-0">
                                        <span className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-500">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <polyline points="14 2 14 8 20 8" />
                                            </svg>
                                        </span>
                                        <span className="text-sm font-medium text-slate-700">발표자료</span>
                                    </div>
                                    <div className="border-l border-slate-200 flex-1 px-4 py-2.5 flex items-center justify-between gap-3 min-w-0">
                                        {newPresentationFile ? (
                                            <>
                                                <span className="text-sm text-slate-700 truncate">{newPresentationFile.name}</span>
                                                <button
                                                    type="button"
                                                    onClick={removePresentation}
                                                    className="text-xs font-medium text-slate-400 hover:text-red-500 shrink-0"
                                                >
                                                    삭제
                                                </button>
                                            </>
                                        ) : existingPresentation && !presentationRemoved ? (
                                            <>
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-sm text-slate-700 truncate">{existingPresentation.name}</span>
                                                    <span className="text-xs text-slate-400 shrink-0">{formatFileSize(existingPresentation.size)}</span>
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => presentationInputRef.current?.click()}
                                                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                                                    >
                                                        변경
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={removePresentation}
                                                        className="text-xs font-medium text-slate-400 hover:text-red-500"
                                                    >
                                                        삭제
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-sm text-slate-400 truncate">PDF를 선택하세요</span>
                                                <button
                                                    type="button"
                                                    onClick={() => presentationInputRef.current?.click()}
                                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 shrink-0"
                                                >
                                                    파일 선택
                                                </button>
                                            </>
                                        )}
                                        <input
                                            ref={presentationInputRef}
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            onChange={handlePresentationChange}
                                            className="hidden"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <div className="flex justify-end gap-3 pt-2">
                            <SubmitButton
                                loading={submitting}
                                loadingText="저장 중..."
                                className="py-2.5 text-sm"
                            >
                                저장
                            </SubmitButton>
                            <Link
                                href={`/submit/${id}`}
                                className="inline-flex items-center px-6 py-2.5 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors"
                            >
                                취소
                            </Link>
                        </div>
                    </form>
                </div>
            </main>
            <ConfirmDialog
                open={confirmOpen}
                title="파일을 삭제하시겠습니까?"
                onConfirm={() => { pendingAction?.(); setConfirmOpen(false); setPendingAction(null); }}
                onCancel={() => { setConfirmOpen(false); setPendingAction(null); }}
            />
        </>
    );
}
