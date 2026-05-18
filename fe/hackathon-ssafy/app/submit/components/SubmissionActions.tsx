"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";
import { ConfirmDialog } from "@/app/components/ConfirmDialog";

export function SubmissionActions({
  submissionId,
  submittedById,
  redirectTo,
}: {
  submissionId: number;
  submittedById: number;
  redirectTo?: string;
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
      <div className="flex gap-2">
        <Link
          href={`/submit/${submissionId}/edit`}
          className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
        >
          수정
        </Link>
        <button
          onClick={() => setConfirmOpen(true)}
          className="px-3 py-1.5 rounded-full border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
        >
          삭제
        </button>
      </div>
    </>
  );
}
