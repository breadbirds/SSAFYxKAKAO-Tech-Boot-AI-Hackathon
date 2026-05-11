import Link from 'next/link';
import FadeIn from './FadeIn';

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

function SplitTitle({ title, badgeClass, textClass }: { title: string; badgeClass: string; textClass: string }) {
    const match = title.match(/^(\[.*?\])\s*(.*)/);
    if (!match) return <span className={textClass}>{title}</span>;
    return (
        <>
            <span className={badgeClass}>{match[1]} </span>
            <span className={textClass}>{match[2]}</span>
        </>
    );
}

export default function NoticeSection({ notices }: NoticeSectionProps) {
    const featured = notices[0] ?? null;
    const list = notices.slice(0, 4);

    return (
        <section className="bg-[#00001E] py-16">
            <div className="site-container">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
                    {/* Left: 공지사항 */}
                    <FadeIn>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-[22px] font-bold text-white">공지사항</h2>
                            <Link href="/notice" className="text-sm text-[#8a93b8] hover:text-white transition-colors">
                                더보기 +
                            </Link>
                        </div>
                        <div>
                            {list.map((n, i) => (
                                <Link
                                    key={i}
                                    href={n.id ? `/notice/${n.id}` : '/notice'}
                                    className="group block border-t border-[rgba(150,170,255,0.15)] py-4"
                                >
                                    <p className="font-mono text-[12px] text-[#8a93b8] mb-1.5">{n.date}</p>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-[15px] leading-snug truncate">
                                            <SplitTitle
                                                title={n.title}
                                                badgeClass="text-[#64D0FF]"
                                                textClass="text-white/85 group-hover:text-white transition-colors"
                                            />
                                        </span>
                                        <span className="text-[#8a93b8] text-base shrink-0">›</span>
                                    </div>
                                </Link>
                            ))}
                            <div className="border-t border-[rgba(150,170,255,0.15)]" />
                        </div>
                    </FadeIn>

                    {/* Right: 새소식 */}
                    <FadeIn delay={150}>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-[22px] font-bold text-white">새소식</h2>
                            <Link href="/notice" className="text-sm text-[#8a93b8] hover:text-white transition-colors">
                                더보기 +
                            </Link>
                        </div>
                        {featured && (
                            <Link href={featured.id ? `/notice/${featured.id}` : '/notice'} className="group block">
                                <div className="rounded-2xl overflow-hidden aspect-video mb-4 bg-[#e8eaef] flex items-center justify-center">
                                    {featured.thumbnail_url ? (
                                        <img
                                            src={featured.thumbnail_url}
                                            alt={featured.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-[#aaa]">
                                            <svg
                                                width="36"
                                                height="36"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                            >
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="m21 15-5-5L5 21" />
                                            </svg>
                                            <span className="text-xs">새소식 이미지 / 로고</span>
                                        </div>
                                    )}
                                </div>
                                <p className="font-mono text-[12px] text-[#8a93b8] mb-2">{featured.date}</p>
                                <p className="text-[15px] leading-snug font-bold">
                                    <SplitTitle
                                        title={featured.title}
                                        badgeClass="text-[#64D0FF]"
                                        textClass="text-white group-hover:text-white/80 transition-colors"
                                    />
                                </p>
                            </Link>
                        )}
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
