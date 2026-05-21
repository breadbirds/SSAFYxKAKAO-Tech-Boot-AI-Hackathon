'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import api from '@/lib/axios';
import { MarkdownEditor } from '@/app/components/MarkdownEditor';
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
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState('');
    const [teamName, setTeamName] = useState('');
    const [description, setDescription] = useState('');
    const [serviceUrl, setServiceUrl] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [existingFiles, setExistingFiles] = useState<FileAttachment[]>([]);
    const [deletedIndices, setDeletedIndices] = useState<Set<number>>(new Set());
    const [newFiles, setNewFiles] = useState<File[]>([]);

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
            setExistingFiles(data.files ?? []);
            setLoading(false);
        });
    }, [id]);

    useEffect(() => {
        if (!isPending && !user) router.replace(`/submit/${id}`);
    }, [isPending, user, router, id]);

    if (loading) return null;

    function markDelete(index: number) {
        askConfirm(() => setDeletedIndices((prev) => new Set([...prev, index])));
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (selected.length) setNewFiles((prev) => [...prev, ...selected]);
    }

    function removeNewFile(index: number) {
        askConfirm(() => setNewFiles((prev) => prev.filter((_, i) => i !== index)));
    }

    async function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            // 높은 인덱스부터 삭제해야 앞쪽 인덱스가 밀리지 않음
            const sortedDeleted = [...deletedIndices].sort((a, b) => b - a);
            for (const index of sortedDeleted) {
                await api.delete(`/api/v1/submissions/${id}/files/${index}`);
            }

            for (const file of newFiles) {
                const formData = new FormData();
                formData.append('file', file);
                await api.post(`/api/v1/submissions/${id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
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
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-medium text-slate-700">추가 링크</span>
                                <span className="text-xs text-sky-400">선택</span>
                            </div>
                            <div className="rounded-xl border border-slate-200 divide-y divide-slate-200">
                                <div className="flex items-center">
                                    <div className="flex items-center gap-3 px-4 py-3 w-44 shrink-0">
                                        <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                                            <span className="text-white text-sm font-bold">G</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-sm font-medium text-slate-700">GitHub</span>
                                            <span className="text-xs text-sky-400">선택</span>
                                        </div>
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
                                        <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center shrink-0">
                                            <span className="text-white text-sm font-bold">Y</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-sm font-medium text-slate-700">YouTube</span>
                                            <span className="text-xs text-sky-400">선택</span>
                                        </div>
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
                            <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
                            <MarkdownEditor
                                value={description}
                                onChange={setDescription}
                                rows={12}
                                placeholder="프로젝트 설명을 입력하세요"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">파일 첨부</label>
                            <div className="rounded-xl border border-slate-200 p-4">
                                {(existingFiles.length > 0 || newFiles.length > 0) && (() => {
                                    const firstVisibleExisting = existingFiles.findIndex((_, i) => !deletedIndices.has(i));
                                    return (
                                        <ul className="mb-3 space-y-2">
                                            {existingFiles.map((file, i) => {
                                                if (deletedIndices.has(i)) return null;
                                                const isThumbnail = i === firstVisibleExisting;
                                                return (
                                                    <li
                                                        key={`existing-${i}`}
                                                        className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg"
                                                    >
                                                        <span className="text-sm text-slate-700 truncate">{file.name}</span>
                                                        <div className="flex items-center gap-2 ml-3 shrink-0">
                                                            {isThumbnail && (
                                                                <span className="text-[11px] font-semibold bg-[#FFF287]/30 text-[#8a7200] px-2 py-0.5 rounded-full">
                                                                    대표 이미지
                                                                </span>
                                                            )}
                                                            <span className="text-xs text-slate-400">
                                                                {formatFileSize(file.size)}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => markDelete(i)}
                                                                className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                                aria-label="삭제"
                                                            >
                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M18 6L6 18M6 6l12 12" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </li>
                                                );
                                            })}
                                            {newFiles.map((file, i) => {
                                                const isThumbnail = firstVisibleExisting === -1 && i === 0;
                                                return (
                                                    <li
                                                        key={`new-${i}`}
                                                        className="flex items-center justify-between bg-blue-50 px-3 py-2 rounded-lg"
                                                    >
                                                        <span className="text-sm text-blue-700 truncate">{file.name}</span>
                                                        <div className="flex items-center gap-2 ml-3 shrink-0">
                                                            {isThumbnail && (
                                                                <span className="text-[11px] font-semibold bg-[#FFF287]/30 text-[#8a7200] px-2 py-0.5 rounded-full">
                                                                    대표 이미지
                                                                </span>
                                                            )}
                                                            <span className="text-xs text-slate-400">
                                                                {formatFileSize(file.size)}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeNewFile(i)}
                                                                className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                                aria-label="삭제"
                                                            >
                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M18 6L6 18M6 6l12 12" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    );
                                })()}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    accept="image/*,.pdf"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-4 py-2.5 rounded-full border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                                >
                                    파일 추가
                                </button>
                                <span className="ml-3 text-xs text-slate-400">이미지, PDF 업로드 가능</span>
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
                                className="px-6 py-2.5 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors"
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
