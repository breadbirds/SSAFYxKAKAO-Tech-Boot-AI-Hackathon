import { notFound } from "next/navigation";
import Link from "next/link";
import { NoticeItemActions } from "../components/OperatorActions";
import { serverBaseUrl } from "@/lib/server-url";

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

async function getNotice(id: string): Promise<NoticeDetail | null> {
  const res = await fetch(
    `${serverBaseUrl}/api/v1/notices/${id}`,
    { cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("공지사항을 불러오지 못했습니다.");
  return res.json();
}

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const notice = await getNotice(id);
  if (!notice) notFound();

  return (
    <>
      <main className="pt-16 min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <Link
            href="/notice"
            className="inline-block text-sm text-slate-400 hover:text-blue-600 transition-colors mb-8"
          >
            ← 공지사항 목록
          </Link>

          {notice.is_pinned && (
            <div className="mb-4">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                📌 고정
              </span>
            </div>
          )}

          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
            {notice.title}
          </h1>
          <div className="flex items-center justify-between pb-8 mb-10 border-b border-slate-100">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span>{notice.created_by.name}</span>
              <span>·</span>
              <span>{new Date(notice.created_at).toLocaleDateString("ko-KR")}</span>
            </div>
            <NoticeItemActions noticeId={notice.id} redirectTo="/notice" />
          </div>

          <div
            className="text-slate-700 leading-relaxed [&_p]:mb-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_li]:mb-1 [&_a]:text-blue-600 [&_a]:underline [&_strong]:font-semibold"
            dangerouslySetInnerHTML={{ __html: notice.content }}
          />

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
        </div>
      </main>
    </>
  );
}
