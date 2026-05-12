"use client";

import { useState } from "react";
import { MarkdownContent } from "./MarkdownContent";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  required?: boolean;
}

export function MarkdownEditor({
  value,
  onChange,
  rows = 12,
  placeholder,
  required,
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
      <div className="flex border-b border-slate-200 bg-slate-50">
        <button
          type="button"
          onClick={() => setTab("write")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            tab === "write"
              ? "text-slate-900 bg-white border-b-2 border-blue-500 -mb-px"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          작성
        </button>
        <button
          type="button"
          onClick={() => setTab("preview")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            tab === "preview"
              ? "text-slate-900 bg-white border-b-2 border-blue-500 -mb-px"
              : "text-slate-400 hover:text-slate-700"
          }`}
        >
          미리보기
        </button>
        <span className="ml-auto px-3 py-2 text-xs text-slate-300 self-center">Markdown</span>
      </div>
      <textarea
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className={`w-full px-4 py-3 text-slate-900 focus:outline-none resize-y font-mono text-sm${
          tab === "preview" ? " hidden" : ""
        }`}
      />
      {tab === "preview" && (
        <div className="px-4 py-3 min-h-[200px]">
          {value ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="text-slate-400 text-sm">내용을 입력하면 미리보기가 표시됩니다.</p>
          )}
        </div>
      )}
    </div>
  );
}
