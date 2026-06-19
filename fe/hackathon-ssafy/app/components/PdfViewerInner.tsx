'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;
const SCALE_STEP = 0.25;
const WHEEL_ZOOM_SENSITIVITY = 0.001;

function clampScale(value: number) {
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100));
}

export default function PdfViewerInner({ url, name }: { url: string; name: string }) {
    const rootRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const dragStateRef = useRef<{ startX: number; startY: number; scrollLeft: number; scrollTop: number } | null>(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const [numPages, setNumPages] = useState(0);
    const [scale, setScale] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const observer = new ResizeObserver((entries) => {
            setContainerWidth(entries[0].contentRect.width);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const onChange = () => {
            const nowFullscreen = document.fullscreenElement === rootRef.current;
            setIsFullscreen(nowFullscreen);
            if (nowFullscreen) setScale(1);
        };
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onWheel = (e: WheelEvent) => {
            if (!e.ctrlKey) return;
            e.preventDefault();
            setScale((s) => clampScale(s - e.deltaY * WHEEL_ZOOM_SENSITIVITY));
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, []);

    useEffect(() => {
        if (!isDragging) return;
        const onMove = (e: MouseEvent) => {
            const el = containerRef.current;
            const start = dragStateRef.current;
            if (!el || !start) return;
            el.scrollLeft = start.scrollLeft - (e.clientX - start.startX);
            el.scrollTop = start.scrollTop - (e.clientY - start.startY);
        };
        const onUp = () => {
            setIsDragging(false);
            dragStateRef.current = null;
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
    }, [isDragging]);

    function onMouseDown(e: React.MouseEvent) {
        const el = containerRef.current;
        if (!el) return;
        dragStateRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            scrollLeft: el.scrollLeft,
            scrollTop: el.scrollTop,
        };
        setIsDragging(true);
    }

    function toggleFullscreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        else rootRef.current?.requestFullscreen();
    }

    return (
        <div
            ref={rootRef}
            className={`rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col ${isFullscreen ? 'h-full' : ''}`}
        >
            {/* 툴바 */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                <span className="text-sm text-slate-600 truncate">{name}</span>
                <div className="flex items-center gap-1 shrink-0">
                    {numPages > 0 && <span className="text-xs text-slate-400 mr-2">{numPages}페이지</span>}
                    <button
                        type="button"
                        onClick={() => setScale((s) => clampScale(s - SCALE_STEP))}
                        disabled={scale <= MIN_SCALE}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                        aria-label="축소"
                        title="축소"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            <line x1="8" y1="11" x2="14" y2="11" />
                        </svg>
                    </button>
                    <span className="text-xs text-slate-400 w-10 text-center">{Math.round(scale * 100)}%</span>
                    <button
                        type="button"
                        onClick={() => setScale((s) => clampScale(s + SCALE_STEP))}
                        disabled={scale >= MAX_SCALE}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                        aria-label="확대"
                        title="확대"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            <line x1="11" y1="8" x2="11" y2="14" />
                            <line x1="8" y1="11" x2="14" y2="11" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-200 transition-colors ml-1"
                        title={isFullscreen ? '전체화면 종료' : '전체화면'}
                        aria-label={isFullscreen ? '전체화면 종료' : '전체화면'}
                    >
                        {isFullscreen ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                                <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                                <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                                <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                                <path d="M16 3h3a2 2 0 0 1 2 2v3" />
                                <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                                <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
                            </svg>
                        )}
                    </button>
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
            <div
                ref={containerRef}
                onMouseDown={onMouseDown}
                className={`overflow-auto bg-slate-100 flex flex-col items-start gap-2 py-2 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} ${isFullscreen ? 'flex-1' : 'max-h-[70vh]'}`}
            >
                <Document
                    file={url}
                    onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                    loading={<div className="py-20 text-sm text-slate-400">불러오는 중...</div>}
                    error={<div className="py-20 text-sm text-red-400">PDF를 불러오지 못했습니다.</div>}
                >
                    {containerWidth > 0 &&
                        Array.from({ length: numPages }, (_, i) => (
                            <Page
                                key={i}
                                pageNumber={i + 1}
                                width={containerWidth * scale}
                                renderTextLayer={false}
                                renderAnnotationLayer={false}
                            />
                        ))}
                </Document>
            </div>
        </div>
    );
}
