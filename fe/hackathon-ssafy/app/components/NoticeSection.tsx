import Link from 'next/link';
import FadeIn from './FadeIn';

export interface Notice {
    title: string;
    date: string;
    badge?: string;
}

export interface NoticeSectionProps {
    notices: Notice[];
}

export default function NoticeSection({ notices }: NoticeSectionProps) {
    const pinned = notices.find((n) => n.badge) ?? notices[0];

    return (
        <section className="bg-white py-16 px-37.5">
            <div>
                <FadeIn>
                    <h2 className="text-[2rem] font-bold leading-12 tracking-[-0.025rem] text-gray-900 mb-14">공지사항</h2>
                </FadeIn>

                <div className="grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-5 lg:gap-8 items-start">
                    {/* Pinned card */}
                    {pinned && (
                        <FadeIn delay={100}>
                            <div className="relative bg-[#00001E] rounded-[22px] p-8 min-h-72 flex flex-col justify-between overflow-hidden">
                                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(100,130,255,0.12),transparent_60%)] pointer-events-none" />

                                <div className="relative">
                                    <div className="flex items-center gap-2 mb-5">
                                        <span className="flex items-center gap-1.5 bg-white/10 text-white/80 text-xs font-semibold tracking-wide px-3 py-1.5 rounded-full">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFF287]" />
                                            PINNED · {pinned.badge ?? '필독'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-white/40 font-mono mb-3">{pinned.date} · 운영팀</p>
                                    <h3 className="text-2xl lg:text-[26px] font-bold text-white leading-snug">
                                        {pinned.title}
                                    </h3>
                                </div>

                                <div className="relative flex items-center justify-between mt-8">
                                    <span className="text-xs font-mono text-white/40">D-31 · 마감까지</span>
                                    <Link
                                        href="/notice"
                                        className="text-sm font-semibold text-white/70 hover:text-white transition-colors"
                                    >
                                        바로가기 →
                                    </Link>
                                </div>
                            </div>
                        </FadeIn>
                    )}

                    {/* Notice list */}
                    <FadeIn delay={200}>
                        <div className="divide-y divide-gray-100 ml-12.5 px-5 pb-5">
                            {notices.slice(0, 5).map((n, i) => (
                                <Link
                                    key={i}
                                    href="/notice"
                                    className="flex items-center gap-4 py-4 px-2 -mx-2 rounded-lg hover:bg-gray-50 transition-colors group"
                                >
                                    <span className="w-12 shrink-0 text-sm text-gray-400 font-mono tabular-nums">
                                        {n.date}
                                    </span>
                                    <span className="flex-1 text-[15px] text-gray-700 group-hover:text-gray-900 truncate transition-colors">
                                        {n.title}
                                    </span>
                                    {n.badge && <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />}
                                </Link>
                            ))}
                        </div>
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
