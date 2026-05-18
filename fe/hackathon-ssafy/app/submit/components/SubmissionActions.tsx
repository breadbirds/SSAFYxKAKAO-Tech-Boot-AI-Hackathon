"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";
import { ConfirmDialog } from "@/app/components/ConfirmDialog";

export function SubmissionEditLink({
  submissionId,
  submittedById,
}: {
  submissionId: number;
  submittedById: number;
}) {
  const { data: user } = useAuth();
  if (!user) return null;
  if (user.role !== "OPERATOR" && Number(user.id) !== submittedById) return null;

  return (
    <Link
      href={`/submit/${submissionId}/edit`}
      className="text-sm text-slate-500 px-3 py-2.5 -mr-3 rounded-lg transition-colors hover:bg-slate-100"
    >
      수정
    </Link>
  );
}

export function SubmissionActions({
  submissionId,
  submittedById,
  redirectTo,
  showDelete = true,
}: {
  submissionId: number;
  submittedById: number;
  redirectTo?: string;
  showDelete?: boolean;
}) {
  const { data: user } = useAuth();
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!user) return null;
  if (user.role !== "OPERATOR" && Number(user.id) !== submittedById) return null;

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
