'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useSyncExternalStore } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth, logout } from '@/lib/auth';

const navItems = [
    { label: '홈', href: '/' },
    { label: '공지사항', href: '/notice' },
    { label: '출품작 제출', href: '/submit' },
    { label: 'Q&A', href: '/qna' },
];

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
    const router = useRouter();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const isHome = pathname === '/';
    const { data: user, isPending } = useAuth();

    useEffect(() => {
        window.history.scrollRestoration = 'manual';
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    async function handleLogout() {
        try {
            await logout();
        } finally {
            queryClient.setQueryData(['auth', 'me'], null);
            router.push('/');
        }
    }

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${
                isHome
                    ? scrolled
                        ? 'bg-[#00001E]/95 backdrop-blur-md border-[rgba(150,170,255,0.18)]'
                        : 'bg-transparent border-transparent'
                    : 'bg-[#00001E] backdrop-blur-md border-[rgba(150,170,255,0.18)]'
            }`}
        >
            <div className="site-container flex items-center justify-between h-20">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3">
                    {/* <Image src="/favicon-4.png" alt="logo" width={24} height={24} className="shrink-0" /> */}
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 text-[12px] tracking-[0.08em] uppercase font-semibold">
                            <span className="text-[#64DCFF]">SSAFY</span>
                            <span className="text-[#e6ebff] font-normal">×</span>
                            <span className="text-[#FFF287] ">Kakao Tech Bootcamp</span>
                        </div>
                        <span className="text-[11px] tracking-[0.25em] uppercase text-[#f0f0f0]">AI HACKATHON</span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-6">
                    <ul className="flex items-center gap-1 text-sm font-medium text-[#8a93b8] list-none m-0 p-0">
                        {navItems.map(({ label, href }) => (
                            <li key={href}>
                                <Link
                                    href={href}
                                    className="px-4 py-2.5 rounded-lg transition-colors hover:bg-white/10"
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {!mounted || isPending ? (
                        <div className="w-20 h-9" />
                    ) : user ? (
                        <div className="flex items-center gap-4">
                            {user.profile_image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={user.profile_image}
                                    alt={user.name}
                                    width={28}
                                    height={28}
                                    className="rounded-full object-cover shrink-0 w-7 h-7"
                                />
                            )}
                            <span className="text-[12px] tracking-[0.08em] text-[#e6ebff] max-w-30 truncate">
                                {user.name}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="text-[12px] tracking-[0.12em] uppercase text-[#e6ebff] px-4.5 py-2.5 rounded-full border border-[rgba(150,170,255,0.18)] bg-[rgba(20,25,60,0.4)] backdrop-blur-sm hover:bg-[rgba(20,25,60,0.7)] transition-colors"
                            >
                                로그아웃
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="text-[12px] tracking-[0.12em] uppercase text-[#e6ebff] px-4.5 py-2.5 rounded-full border border-[rgba(150,170,255,0.18)] bg-[rgba(20,25,60,0.4)] backdrop-blur-sm hover:bg-[rgba(20,25,60,0.7)] transition-colors"
                        >
                            로그인
                        </Link>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button
                    className="md:hidden p-2 text-[#e6ebff]"
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="메뉴 열기"
                >
                    {menuOpen ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        </svg>
                    )}
                </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden bg-[#00001E]/95 backdrop-blur-md border-t border-[rgba(150,170,255,0.18)] px-6 py-4 flex flex-col gap-4">
                    {navItems.map(({ label, href }) => (
                        <Link
                            key={href}
                            href={href}
                            className="text-sm font-medium text-[#8a93b8] hover:text-[#e6ebff] transition-colors"
                            onClick={() => setMenuOpen(false)}
                        >
                            {label}
                        </Link>
                    ))}

                    {mounted && !isPending && (user ? (
                        <>
                            <div className="flex items-center gap-2 py-1">
                                {user.profile_image && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={user.profile_image}
                                        alt={user.name}
                                        className="rounded-full object-cover shrink-0 w-7 h-7"
                                    />
                                )}
                                <span className="text-sm text-[#e6ebff]">{user.name}</span>
                            </div>
                            <button
                                onClick={() => {
                                    setMenuOpen(false);
                                    handleLogout();
                                }}
                                className="text-sm text-[#e6ebff] px-4 py-2.5 rounded-full border border-[rgba(150,170,255,0.18)] text-center"
                            >
                                로그아웃
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="text-sm text-[#e6ebff] px-4 py-2.5 rounded-full border border-[rgba(150,170,255,0.18)] bg-[rgba(20,25,60,0.4)] text-center"
                            onClick={() => setMenuOpen(false)}
                        >
                            로그인
                        </Link>
                    ))}
                </div>
            )}
        </header>
    );
}
