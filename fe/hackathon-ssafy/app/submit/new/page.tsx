'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import api from '@/lib/axios';
import { MarkdownEditor } from '@/app/components/MarkdownEditor';
import Image from 'next/image';
import SubmitButton from '@/app/components/SubmitButton';
import { ConfirmDialog } from '@/app/components/ConfirmDialog';

export default function SubmitNewPage() {
    const { data: user, isPending } = useAuth();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState('');
    const [teamName, setTeamName] = useState('');
    const [description, setDescription] = useState('');
    const [serviceUrl, setServiceUrl] = useState('');
    const [githubUrl, setGithubUrl] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState('');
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
        if (!isPending && !user) router.replace('/login');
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
            const { data: submission } = await api.post(
                '/api/v1/submissions/',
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

            for (const file of files) {
                const formData = new FormData();
                formData.append('file', file);
                await api.post(`/api/v1/submissions/${submission.id}/files`, formData, {
                    headers: { 'Idempotency-Key': crypto.randomUUID() },
                });
            }

            router.push(`/submit/${submission.id}`);
        } catch (err: unknown) {
            const status = (err as { response?: { status: number } })?.response?.status;
            if (status === 401) setError('로그인이 필요합니다.');
            else if (status === 403) setError('권한이 없습니다.');
            else if (status === 413) setError('파일 크기가 너무 큽니다.');
            else setError('제출에 실패했습니다. 관리자에게 문의해주세요.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <main className="pt-20 min-h-screen bg-white">
                <div className="max-w-3xl mx-auto px-6 py-16">
                    <Link
                        href="/submit"
                        className="inline-block text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100 -ml-3 mb-6"
                    >
                        ← 출품작 목록
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mb-8">출품작 제출</h1>
                    <form
                        onSubmit={handleSubmit}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault();
                        }}
                        className="space-y-6"
                    >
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
                            <p
                                className={`mt-1 text-xs text-right ${title.length > 180 ? 'text-red-400' : 'text-slate-400'}`}
                            >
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
                            <p
                                className={`mt-1 text-xs text-right ${teamName.length > 45 ? 'text-red-400' : 'text-slate-400'}`}
                            >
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
                                        <Image
                                            src="/logos/Github.png"
                                            alt="GitHub"
                                            width={28}
                                            height={28}
                                            className="shrink-0"
                                        />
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
                                        <Image
                                            src="/logos/youtube.svg"
                                            alt="YouTube"
                                            width={28}
                                            height={28}
                                            className="shrink-0"
                                        />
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
                                                    {i === 0 && (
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
                            <SubmitButton loading={submitting} loadingText="제출 중..." className="py-2.5 text-sm">
                                등록
                            </SubmitButton>
                            <Link
                                href="/submit"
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
                onConfirm={() => {
                    pendingAction?.();
                    setConfirmOpen(false);
                    setPendingAction(null);
                }}
                onCancel={() => {
                    setConfirmOpen(false);
                    setPendingAction(null);
                }}
            />
        </>
    );
}
