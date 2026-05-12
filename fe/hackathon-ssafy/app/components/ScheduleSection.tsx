import FadeIn from './FadeIn';

const phases = [
    { dates: '05.01 – 05.31', label: '모집·접수', active: true },
    { dates: '06.01 – 06.10', label: '본선 선발', active: false },
    { dates: '06.13 – 06.14', label: '본선 해커톤', active: true },
    { dates: '06.16 – 06.20', label: '결과·시상', active: false },
];

interface ScheduleItem {
    time: string;
    title: string;
    highlight?: boolean;
}

const day1: ScheduleItem[] = [
    { time: '09:00', title: '등록 & 체크인' },
    { time: '10:00', title: '개회식 & 오리엔테이션' },
    { time: '11:00', title: '주제 발표 및 본선 개시', highlight: true },
    { time: '13:00', title: '점심 식사' },
    { time: '18:00', title: '1차 멘토링 · 중간 점검' },
    { time: '22:00', title: '야식 & 자유 개발' },
];

const day2: ScheduleItem[] = [
    { time: '06:00', title: '아침 식사' },
    { time: '09:00', title: '코드 제출 마감', highlight: true },
    { time: '10:00', title: '발표 준비' },
    { time: '13:00', title: '본선 발표' },
    { time: '16:00', title: '심사 및 시상식' },
    { time: '17:30', title: '폐회식' },
];

function DayCard({ date, weekday, subtitle, items }: { date: string; weekday: string; subtitle: string; items: ScheduleItem[] }) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 flex-1">
            <div className="flex items-baseline gap-3 mb-1">
                <span className="text-[32px] font-bold text-gray-900">{date}</span>
                <span className="text-[13px] text-gray-400">({weekday})</span>
                <span className="ml-auto text-[13px] text-gray-400">{subtitle}</span>
            </div>
            <div className="border-t border-gray-200 mt-4 mb-2" />
            {items.map((item) => (
                <div key={item.time} className="flex items-center gap-6 py-3 border-b border-gray-100 last:border-0">
                    <span className={`font-mono text-[14px] w-12 shrink-0 ${item.highlight ? 'font-bold text-brand-blue' : 'text-gray-500'}`}>
                        {item.time}
                    </span>
                    <span className={`text-[15px] ${item.highlight ? 'font-bold text-brand-blue' : 'text-gray-700'}`}>
                        {item.title}
                    </span>
                </div>
            ))}
        </div>
    );
}

export default function ScheduleSection() {
    return (
        <section className="bg-white py-24">
            <div className="site-container">
                <FadeIn className="text-center mb-16">
                    <p className="text-xs tracking-[0.2em] uppercase text-brand-blue font-semibold mb-4">
                        SCHEDULE · 2026
                    </p>
                    <h2 className="text-[40px] font-bold text-gray-900 mb-3">
                        해커톤 <span className="text-brand-blue">일정 안내</span>
                    </h2>
                    <p className="text-[15px] text-gray-500">참가 신청부터 시상까지의 여정을 한눈에 확인하세요.</p>
                </FadeIn>

                {/* Timeline */}
                <FadeIn delay={100} className="mb-16">
                    <div className="relative flex items-start justify-between">
                        <div className="absolute top-[11px] left-0 right-0 h-px bg-gray-200" />
                        {phases.map((phase, i) => (
                            <div key={i} className="relative flex flex-col items-center gap-3 flex-1">
                                <div className={`w-5 h-5 rounded-full border-2 z-10 ${phase.active ? 'bg-brand-blue border-brand-blue' : 'bg-white border-gray-300'}`} />
                                <p className="font-mono text-[12px] text-gray-400 absolute -top-6">{phase.dates}</p>
                                <p className={`text-[14px] font-semibold mt-2 ${phase.active ? 'text-brand-blue' : 'text-gray-500'}`}>
                                    {phase.label}
                                </p>
                            </div>
                        ))}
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
