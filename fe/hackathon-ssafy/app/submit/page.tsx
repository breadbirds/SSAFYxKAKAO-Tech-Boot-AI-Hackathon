import Link from "next/link";
import Header from "../components/Header";

interface SubmissionItem {
  id: number;
  title: string;
  team_name: string;
  thumbnail_url: string | null;
  submitted_by: { id: number; name: string };
  created_at: string;
}

interface PagedResponse {
  items: SubmissionItem[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

const MOCK_SUBMISSIONS: PagedResponse = {
  items: [
    {
      id: 1,
      title: "AI 기반 일정 관리 서비스",
      team_name: "팀 클로드",
      thumbnail_url: null,
      submitted_by: { id: 1, name: "김철수" },
      created_at: "2026-05-01T09:00:00+09:00",
    },
    {
      id: 2,
      title: "카카오 API 활용 맛집 추천 앱",
      team_name: "팀 맛있다",
      thumbnail_url: null,
      submitted_by: { id: 2, name: "이영희" },
      created_at: "2026-05-02T10:00:00+09:00",
    },
    {
      id: 3,
      title: "실시간 협업 코드 에디터",
      team_name: "팀 코딩왕",
      thumbnail_url: null,
      submitted_by: { id: 3, name: "박민준" },
      created_at: "2026-05-03T11:00:00+09:00",
    },
  ],
  total: 3,
  page: 1,
  size: 12,
  pages: 1,
};

async function getSubmissions(page: number): Promise<PagedResponse> {
  const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(
      `${baseUrl}/api/v1/submissions/?page=${page}&size=12`,
      { cache: "no-store" }
    );
    console.log('[submit] status:', res.status);
    if (!res.ok) return MOCK_SUBMISSIONS;
    const data: PagedResponse = await res.json();
    return data;
  } catch (e) {
    console.error('[submit] fetch error:', e);
    return MOCK_SUBMISSIONS;
  }
}

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const data = await getSubmissions(page);

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-white">
        {/* Hero */}
        <section className="py-16 bg-slate-50 border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-3">산출물 제출</h1>
              <p className="text-slate-500 text-lg">팀의 결과물을 제출하고 확인하세요</p>
            </div>
            <Link
              href="/submit/new"
              className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-colors"
            >
              + 제출하기
            </Link>
          </div>
        </section>

        {/* Grid */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          {data.items.length === 0 ? (
            <p className="text-center text-slate-400 py-24 text-lg">
              제출된 산출물이 없습니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/submit/${item.id}`}
                  className="group flex flex-col rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-blue-200 transition-all overflow-hidden"
                >
                  {/* Thumbnail */}
                  <div className="h-40 bg-slate-100 overflow-hidden">
                    {item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-blue-50 to-slate-100 flex items-center justify-center">
                        <span className="text-4xl">🚀</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1 p-6">
                    <span className="text-xs font-semibold text-blue-600 mb-2">
                      {item.team_name}
                    </span>
                    <h3 className="flex-1 text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 mb-4">
                      {item.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{item.submitted_by.name}</span>
                      <span>{new Date(item.created_at).toLocaleDateString("ko-KR")}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="flex justify-center gap-2 mt-14">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/submit?page=${p}`}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    p === page
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
