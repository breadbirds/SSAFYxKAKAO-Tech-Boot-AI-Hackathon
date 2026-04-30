"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export default function AuthCallbackPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    api
      .get("/api/v1/auth/me")
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
        router.replace("/");
      })
      .catch(() => {
        router.replace("/login?error=auth_failed");
      });
  }, [router, queryClient]);

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">로그인 처리 중...</p>
      </div>
    </main>
  );
}