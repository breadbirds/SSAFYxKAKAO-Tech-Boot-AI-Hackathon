import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div style={{ overflowWrap: 'anywhere', wordBreak: 'break-all', minWidth: 0, overflowX: 'hidden' }} className="text-slate-700 leading-relaxed [&_p]:mb-4 [&_p]:break-all [&_p]:wrap-anywhere [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-8 [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_li]:mb-1 [&_li]:break-all [&_li]:wrap-anywhere [&_a]:text-blue-600 [&_a]:underline [&_a]:break-all [&_a]:wrap-anywhere [&_strong]:font-semibold [&_em]:italic [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono [&_pre]:bg-slate-100 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-auto [&_pre]:mb-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-200 [&_blockquote]:pl-4 [&_blockquote]:text-slate-500 [&_blockquote]:mb-4 [&_hr]:border-slate-200 [&_hr]:my-6 [&_table]:w-full [&_table]:mb-4 [&_th]:text-left [&_th]:font-semibold [&_th]:border-b [&_th]:border-slate-200 [&_th]:pb-2 [&_td]:border-b [&_td]:border-slate-100 [&_td]:py-2 [&_td]:break-all [&_td]:wrap-anywhere">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
