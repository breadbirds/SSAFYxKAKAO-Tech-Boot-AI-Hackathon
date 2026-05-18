"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import api from "@/lib/axios";
import type { Question } from "../page";

export default function QnAClient({ initialQuestions }: { initialQuestions: Question[] }) {
  const { data: user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());

  function toggleOpen(id: number) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newContent.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post<Question>(
        "/api/v1/questions/",
        { content: newContent.trim() },
        { headers: { "Idempotency-Key": crypto.randomUUID() } }
      );
      setQuestions((prev) => [data, ...prev]);
      setNewContent("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("질문을 삭제할까요?")) return;
    await api.delete(`/api/v1/questions/${id}`);
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function handleAnswer(id: number) {
    if (!answerText.trim()) return;
    const { data } = await api.put<Question>(
      `/api/v1/questions/${id}/answer`,
      { answer: answerText.trim() },
      { headers: { "Idempotency-Key": crypto.randomUUID() } }
    );
    setQuestions((prev) => prev.map((q) => (q.id === id ? data : q)));
    setAnsweringId(null);
    setAnswerText("");
  }

  function startAnswering(q: Question) {
    setAnsweringId(q.id);
    setAnswerText(q.answer ?? "");
  }

  function cancelAnswering() {
    setAnsweringId(null);
    setAnswerText("");
  }

  const isOperator = user?.role === "OPERATOR";

  return (
    <div>
      {/* 질문 작성 폼 */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-12 p-6 bg-slate-50 rounded-2xl">
          <p className="text-sm font-semibold text-slate-700 mb-3">질문 남기기</p>
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="운영진에게 궁금한 점을 남겨주세요 (최대 500자)"
            maxLength={500}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-slate-400">{newContent.length} / 500</span>
            <button
              type="submit"
              disabled={submitting || !newContent.trim()}
              className="px-5 py-2 rounded-full bg-[#061E91] text-white text-sm font-semibold hover:bg-[#0A2DB5] disabled:opacity-40 transition-colors"
            >
              {submitting ? "등록 중..." : "질문 등록"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-12 p-6 bg-slate-50 rounded-2xl text-center text-slate-500 text-sm">
          <Link href="/login" className="text-[#061E91] font-semibold hover:underline">
            로그인
          </Link>{" "}
          후 질문을 남길 수 있습니다.
        </div>
      )}

      {/* 질문 목록 */}
      {questions.length === 0 ? (
        <p className="text-center text-slate-400 py-24 text-lg">아직 등록된 질문이 없습니다.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {questions.map((q) => {
            const canDelete = user && (isOperator || Number(user.id) === q.asked_by.id);
            const isAnswering = answeringId === q.id;
            const isOpen = openIds.has(q.id);
            const hasAnswer = !!q.answer;

            return (
              <div key={q.id} className="border border-slate-200 rounded-2xl overflow-hidden">
                {/* 질문 헤더 */}
                <div
                  className="p-6 cursor-pointer select-none"
                  onClick={() => toggleOpen(q.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-900 text-[15px] leading-relaxed whitespace-pre-wrap">
                        {q.content}
                      </p>
                      <p className="text-xs text-slate-400 mt-2">
                        {q.asked_by.name} · {new Date(q.created_at).toLocaleDateString("ko-KR")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 mt-0.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                        hasAnswer
                          ? "bg-blue-50 text-[#061E91] border-blue-100"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}>
                        {hasAnswer ? "답변 완료" : "답변 대기"}
                      </span>
                      {canDelete && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(q.id); }}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors"
                        >
                          삭제
                        </button>
                      )}
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 답변 영역 */}
                {isOpen && (
                  <>
                    {q.answer ? (
                      <div className="bg-blue-50 border-t border-slate-200 px-6 py-4">
                        <p className="text-xs font-semibold text-[#061E91] mb-1.5">운영진 답변</p>
                        {isAnswering ? (
                          <AnswerForm
                            value={answerText}
                            onChange={setAnswerText}
                            onSubmit={() => handleAnswer(q.id)}
                            onCancel={cancelAnswering}
                            label="수정 완료"
                          />
                        ) : (
                          <>
                            <p className="text-slate-700 text-[15px] leading-relaxed whitespace-pre-wrap">
                              {q.answer}
                            </p>
                            {q.answered_by && q.answered_at && (
                              <p className="text-xs text-slate-400 mt-2">
                                {q.answered_by.name} · {new Date(q.answered_at).toLocaleDateString("ko-KR")}
                              </p>
                            )}
                            {isOperator && (
                              <button
                                onClick={() => startAnswering(q)}
                                className="mt-3 text-xs text-slate-400 hover:text-slate-600 transition-colors"
                              >
                                답변 수정
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ) : isOperator ? (
                      <div className="border-t border-slate-100 px-6 py-4">
                        {isAnswering ? (
                          <AnswerForm
                            value={answerText}
                            onChange={setAnswerText}
                            onSubmit={() => handleAnswer(q.id)}
                            onCancel={cancelAnswering}
                            label="답변 등록"
                          />
                        ) : (
                          <button
                            onClick={() => startAnswering(q)}
                            className="text-xs text-[#061E91] font-semibold hover:underline"
                          >
                            + 답변 달기
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="border-t border-slate-100 px-6 py-4">
                        <p className="text-sm text-slate-400">아직 답변이 등록되지 않았습니다.</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AnswerForm({
  value,
  onChange,
  onSubmit,
  onCancel,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  label: string;
}) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="답변을 입력하세요 (최대 2000자)"
        rows={3}
        maxLength={2000}
        className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none bg-white"
      />
      <div className="flex gap-2 mt-2">
        <button
          onClick={onSubmit}
          className="px-4 py-1.5 rounded-full bg-[#061E91] text-white text-xs font-semibold hover:bg-[#0A2DB5] transition-colors"
        >
          {label}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-1.5 rounded-full border border-slate-200 text-slate-600 text-xs hover:bg-slate-50 transition-colors"
        >
          취소
        </button>
      </div>
    </div>
  );
}
