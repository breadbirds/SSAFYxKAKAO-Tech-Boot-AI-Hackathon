'use client';

import { useState, useEffect } from 'react';

interface FileItem {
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

export function AttachmentList({ files }: { files: FileItem[] }) {
    const [lightbox, setLightbox] = useState<FileItem | null>(null);

    useEffect(() => {
        document.body.style.overflow = lightbox ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [lightbox]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
        <>
            <ul className="space-y-2">
                {files.map((file, i) => {
                    const isImage = file.content_type.startsWith('image/');
                    const isPdf = file.content_type === 'application/pdf';
                    const isPreviewable = isImage || isPdf;
                    return (
                        <li key={i}>
                            <div
                                className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-xl transition-colors group"
                                role={isPreviewable ? 'button' : undefined}
                                tabIndex={isPreviewable ? 0 : undefined}
                                style={isPreviewable ? { cursor: 'pointer' } : undefined}
                                onClick={isPreviewable ? () => setLightbox(file) : undefined}
                                onKeyDown={isPreviewable ? (e) => { if (e.key === 'Enter') setLightbox(file); } : undefined}
                            >
                                <span className="text-sm text-slate-700 truncate group-hover:text-blue-600 transition-colors">
                                    {file.name}
                                </span>
                                <div className="flex items-center gap-2 ml-4 shrink-0">
                                    <span className="text-xs text-slate-400">{formatFileSize(file.size)}</span>
                                    <a
                                        href={file.url}
                                        download={file.name}
                                        onClick={(e) => e.stopPropagation()}
                                        className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-200 transition-colors"
                                        title="다운로드"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="7 10 12 15 17 10" />
                                            <line x1="12" y1="15" x2="12" y2="3" />
                                        </svg>
                                    </a>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {lightbox && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 flex flex-col"
                    onClick={() => setLightbox(null)}
                >
                    <div
                        className="flex items-center justify-between px-5 py-3 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <span className="text-white/60 text-sm truncate max-w-xs">{lightbox.name}</span>
                        <div className="flex items-center gap-4">
                            <a
                                href={lightbox.url}
                                download={lightbox.name}
                                className="flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-colors"
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                다운로드
                            </a>
                            <button
                                onClick={() => setLightbox(null)}
                                className="text-white/70 hover:text-white transition-colors"
                                aria-label="닫기"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div
                        className="flex-1 flex items-center justify-center p-6 min-h-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {lightbox.content_type === 'application/pdf' ? (
                            <iframe
                                src={lightbox.url}
                                className="w-full h-full rounded-lg"
                                title={lightbox.name}
                            />
                        ) : (
                            <img
                                src={lightbox.url}
                                alt={lightbox.name}
                                className="max-w-full max-h-full object-contain rounded-lg"
                            />
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
