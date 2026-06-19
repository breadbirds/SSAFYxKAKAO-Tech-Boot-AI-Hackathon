'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import api from '@/lib/axios';
import SubmitButton from '@/app/components/SubmitButton';
import { ConfirmDialog } from '@/app/components/ConfirmDialog';

export function SubmissionWriteButton() {
    const { data: user } = useAuth();
    if (user?.role !== 'OPERATOR') return null;

    return (
        <SubmitButton href="/submit/new" className="w-full sm:w-auto shrink-0 px-5 py-2.5 text-sm">
            + 업로드
        </SubmitButton>
    );
}

export function SubmissionEditLink({ submissionId }: { submissionId: number }) {
    const { data: user } = useAuth();
    if (user?.role !== 'OPERATOR') return null;

    return (
        <Link
            href={`/submit/${submissionId}/edit`}
            className="text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
        >
            수정
        </Link>
    );
}

export function SubmissionActions({
    submissionId,
    redirectTo,
    showDelete = true,
}: {
    submissionId: number;
    redirectTo?: string;
    showDelete?: boolean;
}) {
    const { data: user } = useAuth();
    const router = useRouter();
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (user?.role !== 'OPERATOR') return null;

    async function handleDelete() {
        await api.delete(`/api/v1/submissions/${submissionId}`);
        setConfirmOpen(false);
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
    }

    return (
        <>
            <ConfirmDialog
                open={confirmOpen}
                title="출품작을 삭제하시겠습니까?"
                description="삭제된 출품작은 복구할 수 없습니다."
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
            <div className="flex items-center gap-1">
                <Link
                    href={`/submit/${submissionId}/edit`}
                    className="text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
                >
                    수정
                </Link>
                {showDelete && (
                    <>
                        <span className="text-slate-300 select-none">|</span>
                        <button
                            onClick={() => setConfirmOpen(true)}
                            className="text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-red-50 hover:text-red-500"
                        >
                            삭제
                        </button>
                    </>
                )}
            </div>
        </>
    );
}
