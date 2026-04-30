"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, logout } from "@/lib/auth";

const navItems = [
  { label: "홈", href: "/" },
  { label: "공지사항", href: "/notice" },
  { label: "산출물 제출", href: "/submit" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isPending } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      queryClient.setQueryData(["auth", "me"], null);
      router.push("/");
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold text-blue-600">SSAFY</span>
            <span className="text-slate-400 font-light">×</span>
            <span className="text-lg font-bold text-yellow-500">KakaoTech</span>
          </div>
          <span className="hidden sm:block text-sm font-medium text-slate-500 ml-1">
            Hackathon
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              {item.label}
            </Link>
          ))}

          {!isPending && (
            user ? (
              <div className="flex items-center gap-3">
                {user.profile_image && (
                  <img
                    src={user.profile_image}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm font-medium text-slate-700">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm font-semibold px-4 py-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-sm font-semibold px-4 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                로그인
              </Link>
            )
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="메뉴 열기"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 flex flex-col gap-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          {!isPending && (
            user ? (
              <>
                <div className="flex items-center gap-2 py-1">
                  {user.profile_image && (
                    <img
                      src={user.profile_image}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  )}
                  <span className="text-sm font-medium text-slate-700">{user.name}</span>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); handleLogout(); }}
                  className="text-sm font-semibold px-4 py-2 rounded-full border border-slate-200 text-slate-600 text-center hover:bg-slate-100 transition-colors"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="text-sm font-semibold px-4 py-2 rounded-full bg-blue-600 text-white text-center hover:bg-blue-700 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                로그인
              </Link>
            )
          )}
        </div>
      )}
    </header>
  );
}
