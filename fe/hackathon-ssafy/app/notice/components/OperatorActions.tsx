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
  showDelete = true,
}: {
  noticeId: number;
  redirectTo?: string;
  showDelete?: boolean;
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
      <div className="flex items-center gap-1">
        <Link
          href={`/notice/${noticeId}/edit`}
          className="text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
          onClick={(e) => e.stopPropagation()}
        >
          수정
        </Link>
        {showDelete && (
          <>
            <span className="text-slate-300 select-none">|</span>
            <button
              onClick={(e) => { e.stopPropagation(); setConfirmOpen(true); }}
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
