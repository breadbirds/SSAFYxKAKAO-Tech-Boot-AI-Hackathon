import FadeIn from './FadeIn';

const phases = [
    { dates: '05.01 – 05.31', label: '모집·접수', active: true, start: '2026-05-01', end: '2026-05-31' },
    { dates: '06.01 – 06.10', label: '본선 선발', active: false, start: '2026-06-01', end: '2026-06-10' },
    { dates: '06.13 – 06.14', label: '본선 해커톤', active: true, start: '2026-06-13', end: '2026-06-14' },
    { dates: '06.16 – 06.20', label: '결과·시상', active: false, start: '2026-06-16', end: '2026-06-20' },
];

function getCurrentPhaseIndex(): number {
    const now = new Date();
    return phases.findIndex((p) => {
        const start = new Date(p.start);
        const end = new Date(p.end);
        end.setHours(23, 59, 59);
        return now >= start && now <= end;
    });
}

interface ScheduleItem {
    time: string;
    title: string;
    highlight?: boolean;
}

const day1: ScheduleItem[] = [
    { time: '10:00', title: '개회식 & 아이스 브레이킹' },
    { time: '11:30', title: '점심 식사' },
    { time: '12:30', title: '자유 개발', highlight: true },
    { time: '17:00', title: 'AI 특강' },
    { time: '18:00', title: '저녁 식사' },
    { time: '19:00', title: '자유 개발' },
];

const day2: ScheduleItem[] = [
    { time: '08:30', title: '제출 마감 · 아침 식사' },
    { time: '09:30', title: '팀별 발표 및 결선 진출팀 선발' },
    { time: '11:00', title: '점심 식사' },
    { time: '12:00', title: '결선 발표' },
    { time: '14:20', title: '심사 및 시상식' },
    { time: '14:50', title: '폐회식' },
];

function DayCard({
    date,
    weekday,
    subtitle,
    items,
}: {
    date: string;
    weekday: string;
    subtitle: string;
    items: ScheduleItem[];
}) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 md:p-8 flex-1">
            <div className="flex items-baseline gap-3 mb-1">
                <span className="text-[32px] font-bold text-gray-900">{date}</span>
                <span className="text-[13px] text-gray-400">({weekday})</span>
                <span className="ml-auto text-[13px] text-gray-400">{subtitle}</span>
            </div>
            <div className="border-t border-gray-200 mt-4 mb-2" />
            {items.map((item) => (
                <div key={item.time} className="flex items-center gap-6 py-3 border-b border-gray-100 last:border-0">
                    <span
                        className={`text-[14px] w-12 shrink-0 ${item.highlight ? 'font-bold text-[#061E91]' : 'text-gray-500'}`}
                    >
                        {item.time}
                    </span>
                    <span className={`text-[15px] ${item.highlight ? 'font-bold text-[#061E91]' : 'text-gray-700'}`}>
                        {item.title}
                    </span>
                </div>
            ))}
        </div>
    );
}

export default function ScheduleSection() {
    const currentIndex = getCurrentPhaseIndex();

    return (
        <section className="bg-white py-16 sm:py-24 lg:py-32">
            <div className="site-container">
                <FadeIn className="text-center mb-8 sm:mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                        해커톤 <span className="text-[#061E91]">일정 안내</span>
                    </h2>
                    <p className="text-[15px] text-gray-500">참가 신청부터 시상까지의 여정을 한눈에 확인하세요.</p>
                </FadeIn>

                {/* Timeline */}
                <FadeIn delay={100} className="mb-16">
                    <div className="relative flex items-start justify-between pt-8">
                        <div className="absolute top-10.75 left-0 right-0 h-px bg-gray-200" />
                        {phases.map((phase, i) => {
                            const isCurrent = i === currentIndex;
                            return (
                                <div key={i} className="relative flex flex-col items-center gap-3 flex-1">
                                    <div className="relative z-10 w-5 h-5">
                                        {isCurrent && (
                                            <span className="absolute inset-0 rounded-full bg-[#061E91] animate-ping opacity-60" />
                                        )}
                                        <span
                                            className={`absolute inset-0 rounded-full border-2 ${phase.active ? 'bg-[#061E91] border-[#061E91]' : 'bg-white border-gray-300'}`}
                                        />
                                    </div>
                                    <p className="hidden sm:block text-[12px] text-gray-400 absolute -top-6">
                                        {phase.dates}
                                    </p>
                                    <p
                                        className={`text-[11px] sm:text-[14px] font-semibold mt-2 text-center px-1 ${phase.active ? 'text-[#061E91]' : 'text-gray-500'}`}
                                    >
                                        {phase.label}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </FadeIn>

                {/* Day cards */}
                <FadeIn delay={200} className="flex flex-col md:flex-row gap-6">
                    <DayCard date="06.13" weekday="토" subtitle="개회와 개발" items={day1} />
                    <DayCard date="06.14" weekday="일" subtitle="발표와 시상" items={day2} />
                </FadeIn>
            </div>
        </section>
    );
}
