'use client';

import dynamic from 'next/dynamic';

const PdfViewerInner = dynamic(() => import('./PdfViewerInner'), {
    ssr: false,
    loading: () => (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 py-20 text-center text-sm text-slate-400">
            불러오는 중...
        </div>
    ),
});

export function PdfViewer({ url, name }: { url: string; name: string }) {
    return <PdfViewerInner url={url} name={name} />;
}
