"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";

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

  if (!user) return null;
  if (user.role !== "OPERATOR" && Number(user.id) !== submittedById) return null;

  async function handleDelete() {
    if (!confirm("제출물을 삭제할까요?")) return;
    await api.delete(`/api/v1/submissions/${submissionId}`);
    if (redirectTo) router.push(redirectTo);
    else router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Link
        href={`/submit/${submissionId}/edit`}
        className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
      >
        수정
      </Link>
      <button
        onClick={handleDelete}
        className="px-3 py-1.5 rounded-full border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
      >
        삭제
      </button>
    </div>
  );
}
