'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export function PdfViewer({ url, name }: { url: string; name: string }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const [numPages, setNumPages] = useState(0);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const observer = new ResizeObserver((entries) => {
            setContainerWidth(entries[0].contentRect.width);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="rounded-2xl border border-slate-200 overflow-hidden">
            {/* 툴바 */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                <span className="text-sm text-slate-600 truncate">{name}</span>
                <div className="flex items-center gap-3 shrink-0">
                    {numPages > 0 && <span className="text-xs text-slate-400">{numPages}페이지</span>}
                    <a
                        href={url}
                        download={name}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-200 transition-colors"
                        title="다운로드"
                        aria-label="다운로드"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                    </a>
                </div>
            </div>

            {/* 연속 스크롤 페이지 */}
            <div ref={containerRef} className="max-h-[70vh] overflow-y-auto bg-slate-100 flex flex-col items-center gap-2 py-2">
                <Document
                    file={url}
                    onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                    loading={<div className="py-20 text-sm text-slate-400">불러오는 중...</div>}
                    error={<div className="py-20 text-sm text-red-400">PDF를 불러오지 못했습니다.</div>}
                >
                    {containerWidth > 0 &&
                        Array.from({ length: numPages }, (_, i) => (
                            <Page key={i} pageNumber={i + 1} width={containerWidth} renderTextLayer={false} renderAnnotationLayer={false} />
                        ))}
                </Document>
            </div>
        </div>
    );
}
