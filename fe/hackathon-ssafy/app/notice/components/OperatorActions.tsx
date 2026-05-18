"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";
import SubmitButton from "@/app/components/SubmitButton";

export function NoticeWriteButton() {
  const { data: user } = useAuth();
  if (user?.role !== "OPERATOR") return null;

  return (
    <SubmitButton href="/notice/write" className="text-sm px-5 py-2.5">
      + 공지 작성
    </SubmitButton>
  );
}

export function NoticeItemActions({
  noticeId,
  redirectTo,
}: {
  noticeId: number;
  redirectTo?: string;
}) {
  const { data: user } = useAuth();
  const router = useRouter();

  if (user?.role !== "OPERATOR") return null;

  async function handleDelete() {
    if (!confirm("공지사항을 삭제할까요?")) return;
    await api.delete(`/api/v1/notices/${noticeId}`);
    if (redirectTo) router.push(redirectTo);
    else router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Link
        href={`/notice/${noticeId}/edit`}
        className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        수정
      </Link>
      <button
        onClick={(e) => { e.stopPropagation(); handleDelete(); }}
        className="px-3 py-1.5 rounded-full border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
      >
        삭제
      </button>
    </div>
  );
}
