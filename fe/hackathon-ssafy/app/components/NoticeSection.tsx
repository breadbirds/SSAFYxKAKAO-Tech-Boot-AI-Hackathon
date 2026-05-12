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

function SplitTitle({ title, textClass }: { title: string; textClass: string }) {
    const match = title.match(/^(\[.*?\])\s*(.*)/);
    const badge = match ? match[1] : null;
    const text = match ? match[2] : title;
    return (
        <>
            {badge && (
                <span className="shrink-0 text-[12px] font-semibold text-[#64D0FF] border border-[#64D0FF]/40 rounded px-2 py-0.5">
                    {badge}
                </span>
            )}
            <span className={`truncate ${textClass}`}>{text}</span>
        </>
    );
}

export default function NoticeSection({ notices }: NoticeSectionProps) {
    const featured = notices[0] ?? null;
    const list = notices.slice(0, 5);

    return (
        <section className="bg-[#00001E] py-20">
            <div className="site-container">
                <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 lg:gap-24">
                    {/* Left: 공지사항 */}
                    <FadeIn className="flex flex-col min-w-0">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-[28px] font-bold text-white">공지사항</h2>
                            <Link
                                href="/notice"
                                className="text-sm text-[#8a93b8] px-4 py-2.5 rounded-lg transition-colors hover:bg-white/10"
                            >
                                더보기 +
                            </Link>
                        </div>
                        <div>
                            {(() => {
                                const slots = Array.from({ length: 5 }, (_, i) => list[i] ?? null);
                                let counter = 0;
                                return slots.map((n, i) => (
                                    <div key={i} className="border-t border-[rgba(150,170,255,0.15)]">
                                        {n ? (
                                            <Link
                                                href={n.id ? `/notice/${n.id}` : '/notice'}
                                                className="group block py-4 px-3 -mx-3 rounded-xl transition-colors hover:bg-white/5"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                        {n.badge ? (
                                                            <NoticeBadge className="shrink-0 w-10 inline-flex items-center justify-center text-[12px] leading-none px-2 pt-1.25 pb-0.75">
                                                                {n.badge}
                                                            </NoticeBadge>
                                                        ) : (
                                                            <span className="shrink-0 w-10 inline-flex items-center justify-center font-mono text-[13px] text-[#8a93b8]">
                                                                {String(++counter).padStart(2, '0')}
                                                            </span>
                                                        )}
                                                        <SplitTitle
                                                            title={n.title}
                                                            textClass="text-[17px] leading-snug text-white/85"
                                                        />
                                                    </div>
                                                    <span className="font-mono text-[13px] text-[#8a93b8] shrink-0">
                                                        {n.date}
                                                    </span>
                                                </div>
                                            </Link>
                                        ) : (
                                            <div className="py-4 px-3 -mx-3" aria-hidden="true">
                                                <div className="flex items-center gap-3">
                                                    <span className="shrink-0 w-10" />
                                                    <span className="text-[17px] leading-snug opacity-0 select-none">placeholder</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ));
                            })()}
                            <div className="border-t border-[rgba(150,170,255,0.15)]" />
                        </div>
                    </FadeIn>

                    {/* Right: 새소식 */}
                    <FadeIn delay={150} className="flex flex-col min-w-0">
                        <div className="mb-8">
                            <h2 className="text-[28px] font-bold text-white">새소식</h2>
                        </div>
                        {featured && (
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
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="absolute inset-x-0 top-0 px-10 pt-10 pb-20 bg-linear-to-b from-black/85 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <p className="font-mono text-[13px] text-white/60 mb-1.5">{featured.date}</p>
                                    <h3 className="text-[24px] font-bold text-white line-clamp-3">{featured.title}</h3>
                                </div>
                            </Link>
                        )}
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
