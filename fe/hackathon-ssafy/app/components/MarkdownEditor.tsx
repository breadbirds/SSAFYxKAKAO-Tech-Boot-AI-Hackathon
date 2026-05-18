'use client';

import { useRef, useState } from 'react';
import { MarkdownContent } from './MarkdownContent';

interface MarkdownEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    rows?: number;
}

interface ToolbarAction {
    label: string;
    title: string;
    block?: boolean;
    before: string;
    after?: string;
    defaultText?: string;
}

const TOOLBAR: (ToolbarAction | null)[] = [
    { label: 'H1', title: '제목 1', block: true, before: '# ', defaultText: '제목' },
    { label: 'H2', title: '제목 2', block: true, before: '## ', defaultText: '제목' },
    { label: 'H3', title: '제목 3', block: true, before: '### ', defaultText: '제목' },
    null,
    { label: 'B', title: '굵게', before: '**', after: '**', defaultText: '굵은 텍스트' },
    { label: 'I', title: '기울임', before: '*', after: '*', defaultText: '기울임 텍스트' },
    { label: 'S', title: '취소선', before: '~~', after: '~~', defaultText: '취소선 텍스트' },
    null,
    { label: '❝', title: '인용', block: true, before: '> ', defaultText: '인용문' },
    { label: '<>', title: '코드', before: '`', after: '`', defaultText: 'code' },
    { label: '🔗', title: '링크', before: '[', after: '](url)', defaultText: '링크 텍스트' },
];

export function MarkdownEditor({ value, onChange, placeholder, required, rows = 20 }: MarkdownEditorProps) {
    const [previewing, setPreviewing] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    function applyAction(action: ToolbarAction) {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = value.slice(start, end);

        let newValue: string;
        let newCursor: number;

        if (action.block) {
            const lineStart = value.lastIndexOf('\n', start - 1) + 1;
            const insertion = action.before + (selected || action.defaultText || '');
            newValue = value.slice(0, lineStart) + insertion + value.slice(end);
            newCursor = lineStart + insertion.length;
        } else {
            const after = action.after ?? '';
            const text = selected || action.defaultText || '';
            newValue = value.slice(0, start) + action.before + text + after + value.slice(end);
            newCursor = start + action.before.length + text.length + after.length;
        }

        onChange(newValue);
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(newCursor, newCursor);
        });
    }

    return (
        <div className="rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500">
            {/* Toolbar */}
            <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-slate-200 bg-slate-50 rounded-t-xl">
                {TOOLBAR.map((action, i) =>
                    action === null ? (
                        <span key={i} className="w-px h-4 bg-slate-200 mx-1" />
                    ) : (
                        <button
                            key={action.label}
                            type="button"
                            title={action.title}
                            onClick={() => applyAction(action)}
                            className={`px-2 py-1 rounded text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors ${
                                action.label === 'B' ? 'font-bold' :
                                action.label === 'I' ? 'italic' :
                                action.label === 'S' ? 'line-through' : ''
                            }`}
                        >
                            {action.label}
                        </button>
                    )
                )}
                <span className="flex-1" />
                {/* Eye icon — hold to preview */}
                <button
                    type="button"
                    title="누르고 있으면 미리보기"
                    onMouseDown={() => setPreviewing(true)}
                    onMouseUp={() => setPreviewing(false)}
                    onMouseLeave={() => setPreviewing(false)}
                    onTouchStart={() => setPreviewing(true)}
                    onTouchEnd={() => setPreviewing(false)}
                    className={`p-1.5 rounded transition-colors ${
                        previewing ? 'bg-blue-100 text-blue-600' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                    }`}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                </button>
                <span className="ml-1 pr-1 text-xs text-slate-300">Markdown</span>
            </div>

            {/* Editor / Preview */}
            <div style={{ height: `${rows * 30}px` }}>
                <textarea
                    ref={textareaRef}
                    required={required}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    style={{ height: '100%', resize: 'none' }}
                    className={`w-full px-4 py-3 text-slate-900 focus:outline-none overflow-y-auto text-sm rounded-b-xl${
                        previewing ? ' hidden' : ''
                    }`}
                />
                {previewing && (
                    <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }} className="px-4 py-3 rounded-b-xl">
                        {value ? (
                            <MarkdownContent content={value} />
                        ) : (
                            <p className="text-slate-400 text-sm">내용을 입력하면 미리보기가 표시됩니다.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
