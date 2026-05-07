import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";
import { SubmissionActions } from "../components/SubmissionActions";
import DownloadButton from "./DownloadButton";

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
  const res = await fetch(
    `${baseUrl}/api/v1/submissions/${id}`,
    { cache: "no-store" }
  );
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

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-white">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <Link
            href="/submit"
            className="inline-block text-sm text-slate-400 hover:text-blue-600 transition-colors mb-8"
          >
            ← 산출물 목록
          </Link>

          {/* Thumbnail */}
          {submission.thumbnail_url && (
            <div className="rounded-2xl overflow-hidden mb-8 h-64">
              <img
                src={submission.thumbnail_url}
                alt={submission.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <span className="inline-block text-sm font-semibold text-blue-600 mb-3">
            {submission.team_name}
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
            {submission.title}
          </h1>
          <div className="flex items-center justify-between pb-8 mb-10 border-b border-slate-100">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span>{submission.submitted_by.name}</span>
              <span>·</span>
              <span>{new Date(submission.created_at).toLocaleDateString("ko-KR")}</span>
            </div>
            <SubmissionActions
              submissionId={submission.id}
              submittedById={submission.submitted_by.id}
              redirectTo="/submit"
            />
          </div>

          {/* Service URL */}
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

          {/* Description */}
          {submission.description && (
            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap mb-10">
              {submission.description}
            </div>
          )}

          {/* Files */}
          {submission.files.length > 0 && (
            <div className="border-t border-slate-100 pt-8">
              <h2 className="text-sm font-semibold text-slate-700 mb-4">첨부 파일</h2>
              <ul className="space-y-2">
                {submission.files.map((file, i) => {
                  const fileUrl = file.url.startsWith("http") ? file.url : `${process.env.NEXT_PUBLIC_API_URL}${file.url}`;
                  return (
                    <li key={i} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group">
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
    </>
  );
}
