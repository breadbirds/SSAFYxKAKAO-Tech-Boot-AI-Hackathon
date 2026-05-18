"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";
import SubmitButton from "@/app/components/SubmitButton";
import { ConfirmDialog } from "@/app/components/ConfirmDialog";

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
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (user?.role !== "OPERATOR") return null;

  async function handleDelete() {
    await api.delete(`/api/v1/notices/${noticeId}`);
    setConfirmOpen(false);
    if (redirectTo) router.push(redirectTo);
    else router.refresh();
  }

  return (
    <>
      <ConfirmDialog
        open={confirmOpen}
        title="공지사항을 삭제하시겠습니까?"
        description="삭제된 공지사항은 복구할 수 없습니다."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
      <div className="flex gap-2">
        <Link
          href={`/notice/${noticeId}/edit`}
          className="px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          수정
        </Link>
        <button
          onClick={(e) => { e.stopPropagation(); setConfirmOpen(true); }}
          className="px-3 py-1.5 rounded-full border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
        >
          삭제
        </button>
      </div>
    </>
  );
}
