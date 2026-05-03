"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../../components/Header";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";

export default function NoticeEditPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: user, isPending } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/api/v1/notices/${id}`).then(({ data }) => {
      setTitle(data.title);
      setContent(data.content);
      setIsPinned(data.is_pinned);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!isPending && user?.role !== "OPERATOR") router.replace("/notice");
  }, [isPending, user, router]);

  if (loading) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.put(
        `/api/v1/notices/${id}`,
        { title, content, is_pinned: isPinned },
        { headers: { "Idempotency-Key": crypto.randomUUID() } }
      );
      router.push(`/notice/${id}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <Link
            href={`/notice/${id}`}
            className="inline-block text-sm text-slate-400 hover:text-blue-600 transition-colors mb-8"
          >
            ← 공지사항으로 돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mb-8">공지 수정</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">제목</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
              <textarea
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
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
                상단 고정
              </label>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors"
              >
                {submitting ? "저장 중..." : "저장"}
              </button>
              <Link
                href={`/notice/${id}`}
                className="px-6 py-3 rounded-full border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
              >
                취소
              </Link>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
