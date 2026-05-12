"use client";

import { useState } from "react";
import api from "@/lib/axios";

export function LikeButton({ submissionId }: { submissionId: number }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(false);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;

    const nextLiked = !liked;
    setLiked(nextLiked);
    setCount((c) => (nextLiked ? c + 1 : c - 1));
    setPending(true);

    try {
      const { data } = await api.post(`/api/v1/submissions/${submissionId}/likes`);
      setLiked(data.liked);
      setCount(data.count);
    } catch {
      setLiked(liked);
      setCount(count);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1 shrink-0 mt-0.5"
      aria-label={liked ? "좋아요 취소" : "좋아요"}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={liked ? "#FFA0C3" : "none"}
        stroke="#FFA0C3"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-all duration-150"
      >
        <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
      {count > 0 && (
        <span className="text-xs font-medium text-[#FFA0C3]">{count}</span>
      )}
    </button>
  );
}
