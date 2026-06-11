import Link from 'next/link';
import FadeIn from './FadeIn';
import { NoticeBadge } from './NoticeBadge';

export interface Notice {
    id?: number;
    title: string;
    date: string;
    badge?: string;
    thumbnail_url?: string | null;
}

export interface NoticeSectionProps {
    notices: Notice[];
}

export default function NoticeSection({ notices }: NoticeSectionProps) {
    const featured = notices[0] ?? null;
    const list = notices.slice(0, 5);

    return (
        <section className="bg-white py-16 sm:py-24 lg:py-32 rounded-t-3xl">
            <div className="site-container">
                <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 lg:gap-24">
                    {/* Left: 공지사항 */}
                    <FadeIn className="flex flex-col min-w-0">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <p className="text-xs tracking-[0.2em] uppercase text-[#061E91] mb-2">Notice</p>
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">공지사항</h2>
                            </div>
                            <Link
                                href="/notice"
                                className="text-sm text-slate-400 px-4 py-2.5 -mr-4 rounded-lg transition-colors hover:bg-slate-100"
                            >
                                더보기 +
                            </Link>
                        </div>
                        <div className="relative">
                            {notices.length === 0 && (
                                <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-400 z-10">
                                    등록된 공지가 없습니다.
                                </p>
                            )}
                            {(() => {
                                const slots = Array.from({ length: 5 }, (_, i) => list[i] ?? null);
                                let counter = 0;
                                return slots.map((n, i) => (
                                    <div
                                        key={i}
                                        className={`border-t ${notices.length === 0 && i > 0 ? 'border-transparent' : 'border-slate-200'}${i >= 3 ? ' hidden sm:block' : ''}`}
                                    >
                                        {n ? (
                                            <Link
                                                href={n.id ? `/notice/${n.id}` : '/notice'}
                                                className="group block py-4 px-3 -mx-3 rounded-xl transition-colors hover:bg-slate-50"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                        {n.badge ? (
                                                            <NoticeBadge className="shrink-0 w-10 inline-flex items-center justify-center text-[12px] leading-none px-2 pt-1.25 pb-0.75">
                                                                {n.badge}
                                                            </NoticeBadge>
                                                        ) : (
                                                            <span className="shrink-0 w-10 inline-flex items-center justify-center text-[13px] text-slate-400">
                                                                {String(++counter).padStart(2, '0')}
                                                            </span>
                                                        )}
                                                        <span
                                                            className={`truncate text-[14px] sm:text-[17px] leading-snug text-slate-800${n.badge ? ' font-bold' : ''}`}
                                                        >
                                                            {n.title}
                                                        </span>
                                                    </div>
                                                    <span className="text-[13px] text-slate-400 shrink-0">
                                                        {n.date}
                                                    </span>
                                                </div>
                                            </Link>
                                        ) : (
                                            <div className="py-4 px-3 -mx-3" aria-hidden="true">
                                                <div className="flex items-center gap-3">
                                                    <span className="shrink-0 w-10" />
                                                    <span className="text-[17px] leading-snug opacity-0 select-none">
                                                        placeholder
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ));
                            })()}
                            <div className="border-t border-slate-200" />
                        </div>
                    </FadeIn>

                    {/* Right: 새소식 */}
                    <FadeIn delay={150} className="flex flex-col min-w-0">
                        <div className="mb-8">
                            <p className="text-xs tracking-[0.2em] uppercase text-[#061E91] mb-2">New</p>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">새소식</h2>
                        </div>
                        {featured ? (
                            <Link
                                href={featured.id ? `/notice/${featured.id}` : '/notice'}
                                className="group relative flex flex-col flex-1 min-h-56 lg:min-h-0 rounded-2xl overflow-hidden"
                            >
                                {featured.thumbnail_url ? (
                                    <img
                                        src={featured.thumbnail_url}
                                        alt={featured.title}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 bg-linear-to-br from-blue-200 to-sky-300 flex items-center justify-center">
                                        <img src="/favicon-1.png" alt="" className="w-24 h-24 object-contain" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                                <div className="absolute inset-x-0 bottom-0 px-6 pt-28 pb-6 bg-linear-to-t from-black/70 via-black/30 to-transparent">
                                    <p className="text-[12px] text-white/60 mb-1">{featured.date}</p>
                                    <h3 className="text-[18px] font-bold text-white line-clamp-2">{featured.title}</h3>
                                </div>
                            </Link>
                        ) : (
                            <div className="relative flex flex-col flex-1 min-h-56 lg:min-h-0 rounded-2xl overflow-hidden bg-slate-100 items-center justify-center">
                                <img src="/favicon-1.png" alt="" className="w-16 h-16 object-contain opacity-20" />
                            </div>
                        )}
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
