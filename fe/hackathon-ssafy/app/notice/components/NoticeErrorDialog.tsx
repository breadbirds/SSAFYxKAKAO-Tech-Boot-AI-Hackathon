'use client';

import { useState } from 'react';

export function NoticeErrorDialog({ message }: { message: string }) {
    const [open, setOpen] = useState(true);
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <div className="relative bg-white rounded-2xl shadow-xl px-8 py-7 w-full max-w-sm mx-4">
                <h2 className="text-base font-semibold text-slate-900 mb-2">공지사항을 불러오지 못했습니다</h2>
                <p className="text-sm text-slate-500 mb-6">{message}</p>
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="px-4 py-2.5 rounded-full bg-[#061E91] text-white text-sm font-semibold hover:bg-[#0A2DB5] transition-colors"
                    >
                        확인
                    </button>
                </div>
            </div>
        </div>
    );
}
