"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/lib/auth";

interface LikeStatus {
  liked: boolean;
  count: number;
}

async function fetchLikes(submissionId: number): Promise<LikeStatus> {
  const { data } = await api.get(`/api/v1/submissions/${submissionId}/likes`);
  return data;
}

export function LikeButton({
  submissionId,
  showCount = false,
}: {
  submissionId: number;
  showCount?: boolean;
}) {
  const { data: user } = useAuth();
  const queryClient = useQueryClient();
  const isOperator = user?.role === 'OPERATOR';

  const { data } = useQuery({
    queryKey: ["likes", submissionId],
    queryFn: () => fetchLikes(submissionId),
    enabled: isOperator,
  });

  const liked = data?.liked ?? false;
  const count = data?.count ?? 0;

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      api.post(`/api/v1/submissions/${submissionId}/likes`, undefined, {
        headers: { "Idempotency-Key": crypto.randomUUID() },
      }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["likes", submissionId] });
      const prev = queryClient.getQueryData<LikeStatus>(["likes", submissionId]);
      queryClient.setQueryData<LikeStatus>(["likes", submissionId], (old) => ({
        liked: !old?.liked,
        count: old?.liked ? (old.count - 1) : (old?.count ?? 0) + 1,
      }));
      return { prev };
    },
    onSuccess: ({ data }) => {
      queryClient.setQueryData(["likes", submissionId], data);
    },
  });

  if (!isOperator) return null;

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isPending) return;
    mutate();
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1.5 shrink-0 rounded-full px-2 py-1 -mx-2 -my-1 transition-all hover:bg-[#FFA0C3]/10 active:scale-90 cursor-pointer"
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
        className="transition-transform duration-150 hover:scale-110"
      >
        <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
      {showCount && (
        <span className="text-sm font-medium text-[#FFA0C3]">{count}</span>
      )}
    </button>
  );
}
