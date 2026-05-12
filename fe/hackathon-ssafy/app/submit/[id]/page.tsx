import { notFound } from "next/navigation";
import Link from "next/link";
import { SubmissionActions } from "../components/SubmissionActions";
import DownloadButton from "./DownloadButton";
import { LikeButton } from "../LikeButton";

interface FileAttachment {
  name: string;
  url: string;
  size: number;
  content_type: string;
}

interface SubmissionDetail {
  id: number;
  title: string;
  team_name: string;
  description: string | null;
  service_url: string | null;
  thumbnail_url: string | null;
  submitted_by: { id: number; name: string };
  files: FileAttachment[];
  created_at: string;
  updated_at: string;
}

async function getSubmission(id: string): Promise<SubmissionDetail | null> {
  const baseUrl = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  const res = await fetch(`${baseUrl}/api/v1/submissions/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("제출물을 불러오지 못했습니다.");
  return res.json();
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const submission = await getSubmission(id);
  if (!submission) notFound();

  const formattedDate = new Date(submission.created_at).toLocaleDateString(
    "ko-KR",
    { year: "numeric", month: "2-digit", day: "2-digit" }
  );

  return (
    <main className="pt-16 min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <Link
          href="/submit"
          className="inline-block text-sm text-slate-400 hover:text-blue-600 transition-colors"
        >
          ← 산출물 목록
        </Link>

        {/* 중앙 정렬 헤더 */}
        <header className="mt-8 mb-10 text-center relative">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-5">
            {submission.title}
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <span>{submission.team_name}</span>
            <span>·</span>
            <span>{formattedDate}</span>
          </div>
          <div className="flex justify-center mt-4">
            <SubmissionActions
              submissionId={submission.id}
              submittedById={submission.submitted_by.id}
              redirectTo="/submit"
            />
          </div>
          <div className="absolute top-0 right-0">
            <LikeButton submissionId={submission.id} showCount />
          </div>
        </header>

        <hr className="border-slate-100 mb-10" />

        {/* 썸네일: 첨부파일 중 첫 번째 이미지 */}
        {(() => {
          const img = submission.files.find((f) => f.content_type.startsWith("image/"));
          return img ? (
            <div className="rounded-2xl overflow-hidden aspect-2/1 mb-10">
              <img src={img.url} alt={submission.title} className="w-full h-full object-cover" />
            </div>
          ) : null;
        })()}

        {/* 서비스 URL */}
        {submission.service_url && (
          <div className="mb-8 p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-xs font-medium text-blue-500 mb-1">서비스 URL</p>
            <a
              href={submission.service_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-700 underline break-all hover:text-blue-900 transition-colors"
            >
              {submission.service_url}
            </a>
          </div>
        )}

        {/* 설명 */}
        {submission.description && (
          <div className="text-slate-700 leading-relaxed whitespace-pre-wrap mb-10">
            {submission.description}
          </div>
        )}

        {/* 첨부 파일 */}
        {submission.files.length > 0 && (
          <div className="border-t border-slate-100 pt-8">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">첨부 파일</h2>
            <ul className="space-y-2">
              {submission.files.map((file, i) => {
                const fileUrl = file.url.startsWith("http")
                  ? file.url
                  : `${process.env.NEXT_PUBLIC_API_URL}${file.url}`;
                return (
                  <li
                    key={i}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
                  >
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between flex-1 min-w-0"
                    >
                      <span className="text-sm text-slate-700 group-hover:text-blue-700 truncate">
                        {file.name}
                      </span>
                      <span className="text-xs text-slate-400 ml-4 shrink-0">
                        {formatFileSize(file.size)}
                      </span>
                    </a>
                    <DownloadButton url={fileUrl} filename={file.name} />
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
