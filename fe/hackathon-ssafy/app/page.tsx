import Link from "next/link";
import Header from "./components/Header";

const stats = [
  { value: "100+", label: "참가팀" },
  { value: "300+", label: "참가자" },
  { value: "48H", label: "해커톤 시간" },
  { value: "3", label: "시상 부문" },
];

const schedule = [
  {
    date: "D-30",
    title: "참가 신청 마감",
    desc: "팀 구성 및 참가 신청서 제출",
    done: false,
  },
  {
    date: "D-7",
    title: "사전 OT",
    desc: "주제 공개 및 규칙 안내, 개발 환경 점검",
    done: false,
  },
  {
    date: "D-Day",
    title: "해커톤 시작",
    desc: "48시간 집중 개발 시작",
    done: false,
  },
  {
    date: "D+2",
    title: "산출물 제출 & 발표",
    desc: "최종 결과물 제출 및 심사위원 발표",
    done: false,
  },
  {
    date: "D+2",
    title: "시상식",
    desc: "최우수상·우수상·장려상 시상",
    done: false,
  },
];

const features = [
  {
    icon: "💡",
    title: "혁신적인 아이디어",
    desc: "실생활 문제를 해결하는 창의적인 기술 솔루션을 개발하세요.",
  },
  {
    icon: "🤝",
    title: "전문가 멘토링",
    desc: "SSAFY와 KakaoTech 현직 개발자들의 실시간 멘토링을 받을 수 있습니다.",
  },
  {
    icon: "🏆",
    title: "풍성한 시상",
    desc: "최우수팀에게는 상금과 함께 채용 연계 혜택이 제공됩니다.",
  },
  {
    icon: "🚀",
    title: "인프라 지원",
    desc: "AWS·카카오 클라우드 크레딧 및 개발 도구를 무상으로 지원합니다.",
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <main className="pt-16">
        {/* Hero */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-950">
          {/* Background grid */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          {/* Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 rounded-full bg-blue-600/20 blur-[100px]" />

          <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm text-slate-300 mb-8">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              참가 신청 진행 중
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white leading-tight tracking-tight mb-6">
              <span className="block sm:inline text-blue-400">SSAFY</span>
              <span className="hidden sm:inline text-slate-400 font-light mx-3">×</span>
              <span className="block sm:inline text-yellow-400">KakaoTech</span>
              <br className="hidden sm:block" />
              <span>Hackathon 2025</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              혁신적인 아이디어로 미래를 만들어가는 개발자들의 축제.
              <br className="hidden md:block" />
              48시간, 당신의 코드로 세상을 바꿔보세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/notice"
                className="px-8 py-4 rounded-full bg-blue-600 text-white font-semibold text-base hover:bg-blue-500 transition-colors"
              >
                공지사항 보기
              </Link>
              <Link
                href="/submit"
                className="px-8 py-4 rounded-full border border-white/30 text-white font-semibold text-base hover:bg-white/10 transition-colors"
              >
                산출물 제출 →
              </Link>
            </div>
          </div>

          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-slate-50 to-transparent" />
        </section>

        {/* Stats */}
        <section className="bg-slate-50 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-4xl font-extrabold text-blue-600 mb-1">{s.value}</div>
                  <div className="text-sm text-slate-500 font-medium">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-white py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                왜 이 해커톤인가요?
              </h2>
              <p className="text-slate-500 text-lg max-w-xl mx-auto">
                SSAFY와 KakaoTech가 함께 만드는 특별한 개발자 경험
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-50 hover:bg-blue-50 hover:shadow-md transition-all group"
                >
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section className="bg-slate-50 py-24">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">진행 일정</h2>
              <p className="text-slate-500 text-lg">해커톤 주요 일정을 확인하세요</p>
            </div>
            <div className="relative">
              {/* Line */}
              <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-200 md:left-1/2" />
              <div className="space-y-10">
                {schedule.map((item, i) => (
                  <div
                    key={i}
                    className={`relative flex items-start gap-6 md:gap-0 ${
                      i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* Dot */}
                    <div className="absolute left-6 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow md:left-1/2" />
                    {/* Card */}
                    <div
                      className={`ml-12 md:ml-0 w-full md:w-5/12 ${
                        i % 2 === 0 ? "md:pr-12" : "md:pl-12"
                      }`}
                    >
                      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                          {item.date}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-3 mb-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-500">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Organizers */}
        <section className="bg-white py-24">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">주최 기관</h2>
            <p className="text-slate-500 text-lg mb-16">
              국내 최고의 IT 교육·기술 기관이 함께합니다
            </p>
            <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
              {/* SSAFY card */}
              <div className="w-full max-w-xs p-8 rounded-3xl border-2 border-blue-100 bg-blue-50 hover:border-blue-300 hover:shadow-lg transition-all">
                <div className="text-5xl font-extrabold text-blue-600 mb-3">SSAFY</div>
                <div className="text-sm font-medium text-blue-500 mb-4">
                  Samsung SW Academy For Youth
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  삼성청년SW아카데미. 소프트웨어 역량을 갖춘 개발자를 양성하는 삼성의 교육 프로그램입니다.
                </p>
              </div>

              <div className="text-3xl text-slate-300 font-light hidden sm:block">×</div>

              {/* KakaoTech card */}
              <div className="w-full max-w-xs p-8 rounded-3xl border-2 border-yellow-100 bg-yellow-50 hover:border-yellow-300 hover:shadow-lg transition-all">
                <div className="text-5xl font-extrabold text-yellow-500 mb-3">Kakao</div>
                <div className="text-sm font-medium text-yellow-600 mb-4">KakaoTech Bootcamp</div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  카카오의 현직 엔지니어링 기술과 인프라를 활용한 실전형 IT 교육 프로그램입니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-slate-950 py-24">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              지금 바로 참여하세요
            </h2>
            <p className="text-slate-400 text-lg mb-10">
              공지사항을 확인하고 산출물을 제출하세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/notice"
                className="px-8 py-4 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-colors"
              >
                공지사항 확인
              </Link>
              <Link
                href="/login"
                className="px-8 py-4 rounded-full border border-slate-600 text-slate-300 font-semibold hover:bg-slate-800 transition-colors"
              >
                로그인
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-950 border-t border-slate-800 py-10">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <span className="font-bold text-blue-400">SSAFY</span>
              <span className="text-slate-600">×</span>
              <span className="font-bold text-yellow-400">KakaoTech</span>
              <span className="ml-2">Hackathon 2025</span>
            </div>
            <div className="flex gap-6 text-sm text-slate-500">
              <Link href="/notice" className="hover:text-slate-300 transition-colors">공지사항</Link>
              <Link href="/submit" className="hover:text-slate-300 transition-colors">산출물 제출</Link>
              <Link href="/login" className="hover:text-slate-300 transition-colors">로그인</Link>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
