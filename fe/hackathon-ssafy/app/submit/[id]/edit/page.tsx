"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../../components/Header";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";

export default function SubmissionEditPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: user, isPending } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [teamName, setTeamName] = useState("");
  const [description, setDescription] = useState("");
  const [serviceUrl, setServiceUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/api/v1/submissions/${id}`).then(({ data }) => {
      setTitle(data.title);
      setTeamName(data.team_name);
      setDescription(data.description ?? "");
      setServiceUrl(data.service_url ?? "");
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!isPending && !user) router.replace(`/submit/${id}`);
  }, [isPending, user, router, id]);

  if (loading) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.put(
        `/api/v1/submissions/${id}`,
        {
          title,
          team_name: teamName,
          description: description || null,
          service_url: serviceUrl || null,
        },
        { headers: { "Idempotency-Key": crypto.randomUUID() } }
      );
      router.push(`/submit/${id}`);
    } catch (err: unknown) {
      const status = (err as { response?: { status: number } })?.response?.status;
      if (status === 401) setError("로그인이 필요합니다.");
      else if (status === 403) setError("수정 권한이 없습니다.");
      else setError("저장에 실패했습니다. 다시 시도해주세요.");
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
            href={`/submit/${id}`}
            className="inline-block text-sm text-slate-400 hover:text-blue-600 transition-colors mb-8"
          >
            ← 산출물로 돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mb-8">산출물 수정</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                제목 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="프로젝트 제목을 입력하세요"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                팀 이름 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="팀 이름을 입력하세요"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                서비스 URL
              </label>
              <input
                type="url"
                value={serviceUrl}
                onChange={(e) => setServiceUrl(e.target.value)}
                placeholder="https://your-service.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
                placeholder="프로젝트 설명을 입력하세요"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors"
              >
                {submitting ? "저장 중..." : "저장"}
              </button>
              <Link
                href={`/submit/${id}`}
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
