import { notFound } from "next/navigation";
import Link from "next/link";
import { NoticeItemActions } from "../components/OperatorActions";
import { serverBaseUrl } from "@/lib/server-url";
import Footer from "@/app/components/Footer";

interface FileAttachment {
  name: string;
  url: string;
  size: number;
  content_type: string;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

interface NoticeDetail {
  id: number;
  title: string;
  is_pinned: boolean;
  content: string;
  files: FileAttachment[];
  created_by: { id: number; name: string };
  created_at: string;
  updated_at: string;
}

interface AdjacentNotice {
  id: number;
  title: string;
}

async function getNotice(id: string): Promise<NoticeDetail | null> {
  const res = await fetch(`${serverBaseUrl}/api/v1/notices/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("공지사항을 불러오지 못했습니다.");
  return res.json();
}

async function getAdjacentNotices(currentId: number): Promise<{
  prev: AdjacentNotice | null;
  next: AdjacentNotice | null;
}> {
  try {
    const res = await fetch(
      `${serverBaseUrl}/api/v1/notices/?page=1&size=100`,
      { cache: "no-store" }
    );
    if (!res.ok) return { prev: null, next: null };
    const data = await res.json();
    const items: AdjacentNotice[] = data.items ?? [];
    const idx = items.findIndex((n) => n.id === currentId);
    if (idx === -1) return { prev: null, next: null };
    return {
      prev: idx < items.length - 1 ? items[idx + 1] : null,
      next: idx > 0 ? items[idx - 1] : null,
    };
  } catch {
    return { prev: null, next: null };
  }
}

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [notice, adjacent] = await Promise.all([
    getNotice(id),
    getAdjacentNotices(Number(id)),
  ]);
  if (!notice) notFound();

  const formattedDate = new Date(notice.created_at).toLocaleDateString(
    "ko-KR",
    { year: "numeric", month: "2-digit", day: "2-digit" }
  );

  return (
    <>
    <main className="pt-20 bg-white grow flex flex-col">
      <div className="max-w-3xl w-full mx-auto px-6 py-16 flex flex-col grow">
        <div className="flex items-center justify-between">
          <Link
            href="/notice"
            className="text-sm text-slate-500 px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-100"
          >
            ← 공지사항 목록
          </Link>
          <NoticeItemActions noticeId={notice.id} redirectTo="/notice" />
        </div>

        {/* 중앙 정렬 헤더 */}
        <header className="mt-8 mb-10 text-center relative">
          {notice.is_pinned && (
            <div className="absolute bottom-0 right-0">
              <span className="inline-block text-xs font-semibold text-[#FFA0C3] bg-[#FFA0C3]/15 px-3 py-1 rounded-full">
                중요
              </span>
            </div>
          )}
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-5">
            {notice.title}
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <span>{notice.created_by.name}</span>
            <span>·</span>
            <span>{formattedDate}</span>
          </div>
        </header>

        <hr className="border-slate-100 mb-10" />

        {/* 썸네일: 첨부파일 중 첫 번째 이미지 */}
        {(() => {
          const img = notice.files.find((f) => f.content_type.startsWith("image/"));
          return img ? (
            <div className="rounded-2xl overflow-hidden aspect-2/1 mb-10">
              <img src={img.url} alt={notice.title} className="w-full h-full object-cover" />
            </div>
          ) : null;
        })()}

        {/* 본문 */}
        <div
          className="text-slate-700 leading-relaxed [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_li]:mb-1 [&_a]:text-blue-600 [&_a]:underline [&_strong]:font-semibold"
          dangerouslySetInnerHTML={{ __html: notice.content }}
        />

        {/* 첨부 파일 */}
        {notice.files.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-slate-500 mb-3">첨부 파일</h2>
            <ul className="space-y-2">
              {notice.files.map((file, i) => (
                <li key={i}>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-xl transition-colors group"
                  >
                    <span className="text-sm text-slate-700 truncate group-hover:text-blue-600 transition-colors">
                      {file.name}
                    </span>
                    <span className="text-xs text-slate-400 ml-4 shrink-0">
                      {formatFileSize(file.size)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 이전글 / 다음글 */}
        {(adjacent.prev || adjacent.next) && (
          <div className="mt-auto pt-10 grid grid-cols-2 gap-4">
            {adjacent.prev ? (
              <Link
                href={`/notice/${adjacent.prev.id}`}
                className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all"
              >
                <p className="text-xs text-slate-400 mb-1">이전 글</p>
                <p className="text-sm text-slate-700 font-medium group-hover:text-blue-600 line-clamp-2">
                  {adjacent.prev.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
            {adjacent.next ? (
              <Link
                href={`/notice/${adjacent.next.id}`}
                className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-right"
              >
                <p className="text-xs text-slate-400 mb-1">다음 글</p>
                <p className="text-sm text-slate-700 font-medium group-hover:text-blue-600 line-clamp-2">
                  {adjacent.next.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </div>
        )}
      </div>
    </main>
    <Footer />
    </>
  );
}
