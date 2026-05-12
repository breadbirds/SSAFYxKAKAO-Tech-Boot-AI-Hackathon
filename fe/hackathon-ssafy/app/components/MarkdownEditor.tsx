'use client';

import { useState } from 'react';
import { MarkdownContent } from './MarkdownContent';

interface MarkdownEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    rows?: number;
}

export function MarkdownEditor({ value, onChange, placeholder, required, rows = 20 }: MarkdownEditorProps) {
    const [tab, setTab] = useState<'write' | 'preview'>('write');

    return (
        <div className="rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500">
            <div className="flex border-b border-slate-200 bg-slate-50 rounded-t-xl overflow-hidden">
                <button
                    type="button"
                    onClick={() => setTab('write')}
                    className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                        tab === 'write'
                            ? 'text-slate-900 bg-white border-blue-500'
                            : 'text-slate-400 hover:text-slate-700 border-transparent'
                    }`}
                >
                    작성
                </button>
                <button
                    type="button"
                    onClick={() => setTab('preview')}
                    className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                        tab === 'preview'
                            ? 'text-slate-900 bg-white border-blue-500'
                            : 'text-slate-400 hover:text-slate-700 border-transparent'
                    }`}
                >
                    미리보기
                </button>
                <span className="ml-auto px-3 py-2 text-xs text-slate-300 self-center">Markdown</span>
            </div>
            <div style={{ height: `${rows * 30}px` }}>
                <textarea
                    required={required}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    style={{ height: '100%', resize: 'none' }}
                    className={`w-full px-4 py-3 text-slate-900 focus:outline-none overflow-y-auto font-mono text-sm rounded-b-xl${
                        tab === 'preview' ? ' hidden' : ''
                    }`}
                />
                {tab === 'preview' && (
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
