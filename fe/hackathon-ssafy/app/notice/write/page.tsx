'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import api from '@/lib/axios';
import { MarkdownEditor } from '@/app/components/MarkdownEditor';
import SubmitButton from '@/app/components/SubmitButton';
import { ConfirmDialog } from '@/app/components/ConfirmDialog';

export default function NoticeWritePage() {
    const { data: user, isPending } = useAuth();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isPinned, setIsPinned] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

    function askConfirm(action: () => void) {
        setPendingAction(() => action);
        setConfirmOpen(true);
    }

    useEffect(() => {
        if (!isPending && user?.role !== 'OPERATOR') router.replace('/notice');
    }, [isPending, user, router]);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (selected.length) setFiles((prev) => [...prev, ...selected]);
    }

    function removeFile(index: number) {
        askConfirm(() => setFiles((prev) => prev.filter((_, i) => i !== index)));
    }

    async function handleSubmit(e: React.SyntheticEvent) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            const { data: notice } = await api.post(
                '/api/v1/notices/',
                { title, content, is_pinned: isPinned },
                { headers: { 'Idempotency-Key': crypto.randomUUID() } }
            );

            for (const file of files) {
                const formData = new FormData();
                formData.append('file', file);
                await api.post(`/api/v1/notices/${notice.id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
            }

            router.push('/notice');
        } catch (err: unknown) {
            const status = (err as { response?: { status: number } })?.response?.status;
            if (status === 413) {
                setError('파일 크기가 너무 큽니다.');
            } else if (status === 401 || status === 403) {
                setError('등록 권한이 없습니다.');
            } else {
                setError('등록에 실패했습니다. 관리자에게 문의해주세요.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <main className="pt-20 min-h-screen bg-white">
                <div className="max-w-3xl mx-auto px-6 py-16">
                    <Link
                        href="/notice"
                        className="inline-block text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100 -ml-3 mb-6"
                    >
                        ← 공지사항 목록
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mb-8">공지 작성</h1>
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
                                placeholder="공지 제목을 입력하세요"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className={`mt-1 text-xs text-right ${title.length > 180 ? 'text-red-400' : 'text-slate-400'}`}>
                                {title.length} / 200
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                내용 <span className="text-red-400">*</span>
                            </label>
                            <MarkdownEditor
                                required
                                value={content}
                                onChange={setContent}
                                rows={12}
                                placeholder="공지 내용을 입력하세요"
                            />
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
                                {files.length > 0 && (
                                    <ul className="mb-3 space-y-2">
                                        {files.map((file, i) => (
                                            <li
                                                key={i}
                                                className="flex items-center justify-between text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-lg"
                                            >
                                                <span className="truncate">{file.name}</span>
                                                <div className="flex items-center gap-2 ml-3 shrink-0">
                                                    {file.type.startsWith('image/') && files.findIndex(f => f.type.startsWith('image/')) === i && (
                                                        <span className="text-[11px] font-semibold bg-[#FFF287]/30 text-[#8a7200] px-2 py-0.5 rounded-full">
                                                            대표 이미지
                                                        </span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile(i)}
                                                        className="px-2 py-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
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
                                    파일 선택
                                </button>
                                <span className="ml-3 text-xs text-slate-400">이미지, PDF 업로드 가능</span>
                            </div>
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <div className="flex justify-end gap-3 pt-2">
                            <SubmitButton loading={submitting} loadingText="등록 중..." className="py-2.5 text-sm">
                                등록
                            </SubmitButton>
                            <Link
                                href="/notice"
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
