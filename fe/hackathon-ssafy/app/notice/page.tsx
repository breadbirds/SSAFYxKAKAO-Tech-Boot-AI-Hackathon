import Link from "next/link";
import Header from "../components/Header";
import { NoticeWriteButton, NoticeItemActions } from "./components/OperatorActions";
import { serverBaseUrl } from "@/lib/server-url";

interface NoticeItem {
  id: number;
  title: string;
  is_pinned: boolean;
  created_by: { id: number; name: string };
  created_at: string;
}

interface PagedResponse {
  items: NoticeItem[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

const MOCK_NOTICES: PagedResponse = {
  items: [
    {
      id: 1,
      title: "해커톤 일정 및 장소 안내",
      is_pinned: true,
      created_by: { id: 1, name: "운영진" },
      created_at: "2026-05-01T09:00:00+09:00",
    },
    {
      id: 2,
      title: "산출물 제출 가이드라인 공지",
      is_pinned: false,
      created_by: { id: 1, name: "운영진" },
      created_at: "2026-05-02T14:00:00+09:00",
    },
    {
      id: 3,
      title: "개발 환경 및 사용 가능한 AWS 리소스 안내",
      is_pinned: false,
      created_by: { id: 1, name: "운영진" },
      created_at: "2026-05-03T10:00:00+09:00",
    },
  ],
  total: 3,
  page: 1,
  size: 12,
  pages: 1,
};

async function getNotices(page: number): Promise<PagedResponse> {
  try {
    const res = await fetch(
      `${serverBaseUrl}/api/v1/notices/?page=${page}&size=12`,
      { cache: "no-store" }
    );
    if (!res.ok) return MOCK_NOTICES;
    const data: PagedResponse = await res.json();
    return data.items.length > 0 ? data : MOCK_NOTICES;
  } catch {
    return MOCK_NOTICES;
  }
}

export default async function NoticePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const data = await getNotices(page);

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-white">
        {/* Hero */}
        <section className="py-16 bg-slate-50 border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-3">공지사항</h1>
              <p className="text-slate-500 text-lg">해커톤 관련 공지를 확인하세요</p>
            </div>
            <NoticeWriteButton />
          </div>
        </section>

        {/* Grid */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          {data.items.length === 0 ? (
            <p className="text-center text-slate-400 py-24 text-lg">
              등록된 공지사항이 없습니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items.map((notice) => (
                <div
                  key={notice.id}
                  className="group flex flex-col rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-blue-200 transition-all overflow-hidden"
                >
                  <div className="h-2 bg-linear-to-r from-blue-600 to-blue-400" />
                  <div className="flex flex-col flex-1 p-6">
                    {notice.is_pinned && (
                      <span className="self-start text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full mb-3">
                        📌 고정
                      </span>
                    )}
                    <Link href={`/notice/${notice.id}`} className="flex-1 block mb-4">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2">
                        {notice.title}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-slate-400">
                        <span>{notice.created_by.name}</span>
                        <span className="mx-1">·</span>
                        <span>{new Date(notice.created_at).toLocaleDateString("ko-KR")}</span>
                      </div>
                      <NoticeItemActions noticeId={notice.id} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="flex justify-center gap-2 mt-14">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/notice?page=${p}`}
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
