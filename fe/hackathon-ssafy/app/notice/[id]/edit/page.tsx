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

export default function NoticeEditPage() {
    const params = useParams();
    const id = params.id as string;
    const { data: user, isPending } = useAuth();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isPinned, setIsPinned] = useState(false);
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
        api.get(`/api/v1/notices/${id}`).then(({ data }) => {
            setTitle(data.title);
            setContent(data.content);
            setIsPinned(data.is_pinned);
            setExistingFiles(data.files ?? []);
            setLoading(false);
        });
    }, [id]);

    useEffect(() => {
        if (!isPending && user?.role !== 'OPERATOR') router.replace('/notice');
    }, [isPending, user, router]);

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
            const sortedDeleted = [...deletedIndices].sort((a, b) => b - a);
            for (const index of sortedDeleted) {
                await api.delete(`/api/v1/notices/${id}/files/${index}`);
            }

            for (const file of newFiles) {
                const formData = new FormData();
                formData.append('file', file);
                await api.post(`/api/v1/notices/${id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
            }

            await api.put(
                `/api/v1/notices/${id}`,
                { title, content, is_pinned: isPinned },
                { headers: { 'Idempotency-Key': crypto.randomUUID() } }
            );

            router.push(`/notice/${id}`);
        } catch (err: unknown) {
            const status = (err as { response?: { status: number } })?.response?.status;
            if (status === 413) setError('파일 크기가 너무 큽니다.');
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
                        href={`/notice/${id}`}
                        className="inline-block text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100 -ml-3 mb-6"
                    >
                        ← 공지사항으로 돌아가기
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mb-8">공지 수정</h1>
                    <form onSubmit={handleSubmit} onKeyDown={(e) => { if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault(); }} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">제목</label>
                            <input
                                type="text"
                                required
                                maxLength={200}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className={`mt-1 text-xs text-right ${title.length > 180 ? 'text-red-400' : 'text-slate-400'}`}>
                                {title.length} / 200
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
                            <MarkdownEditor required value={content} onChange={setContent} rows={12} />
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                id="pinned"
                                type="checkbox"
                                checked={isPinned}
                                onChange={(e) => setIsPinned(e.target.checked)}
                                className="w-4 h-4 accent-blue-600"
                            />
                            <label htmlFor="pinned" className="text-sm font-medium text-slate-700">
                                중요 공지
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">파일 첨부</label>
                            <div className="rounded-xl border border-slate-200 p-4">
                                {(existingFiles.length > 0 || newFiles.length > 0) && (() => {
                                    const firstVisibleExisting = existingFiles.findIndex((file, i) => !deletedIndices.has(i) && file.content_type.startsWith('image/'));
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
                                                const isThumbnail = firstVisibleExisting === -1 && i === 0 && file.type.startsWith('image/');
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
                            <SubmitButton loading={submitting} loadingText="저장 중..." className="py-2.5 text-sm">
                                저장
                            </SubmitButton>
                            <Link
                                href={`/notice/${id}`}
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
