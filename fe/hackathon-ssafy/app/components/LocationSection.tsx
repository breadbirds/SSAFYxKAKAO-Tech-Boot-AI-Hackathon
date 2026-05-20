'use client';

import Script from 'next/script';
import { useRef, useState } from 'react';

const TABS = ['대중교통', '주차 안내'] as const;
type Tab = (typeof TABS)[number];

const MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? 'ea2483e6644a046b9363b9c5f1a7c9a6';

const TRANSIT_INFO = [
    {
        icon: '🚇',
        label: '지하철',
        lines: ['2호선 선릉역 3번 출구 → 도보 5분', '분당선 선릉역 3번 출구 → 도보 5분'],
    },
    {
        icon: '🚌',
        label: '버스',
        lines: ['간선버스 141, 3412 → 선릉역 하차', '지선버스 4412 → 선릉CGV 하차'],
    },
];

const PARKING_INFO = [
    '건물 내 지하 주차장 이용 가능 (B1~B3)',
    '행사 당일 주차 도장 지급 (최대 4시간 무료)',
    '무료 주차 초과 시 10분당 1,000원',
    '주차 공간이 협소할 수 있으니 대중교통 이용을 권장합니다',
];

export default function LocationSection() {
    const mapRef = useRef<HTMLDivElement>(null);
    const [activeTab, setActiveTab] = useState<Tab>('대중교통');

    function handleMapLoad() {
        const container = mapRef.current;
        if (!container) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const kakao = (window as any).kakao;
        kakao.maps.load(() => {
            const map = new kakao.maps.Map(container, {
                center: new kakao.maps.LatLng(37.33, 127.1),
                level: 3,
            });
            const places = new kakao.maps.services.Places();
            places.keywordSearch('카카오 AI 캠퍼스', (result: Array<{ x: string; y: string }>, status: string) => {
                if (status === kakao.maps.services.Status.OK) {
                    const coords = new kakao.maps.LatLng(Number(result[0].y), Number(result[0].x));
                    map.setCenter(coords);
                    new kakao.maps.Marker({ position: coords, map });
                }
            });
        });
    }

    return (
        <>
            <Script
                src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${MAP_KEY}&libraries=services&autoload=false`}
                strategy="afterInteractive"
                onLoad={handleMapLoad}
            />
            <section className="bg-gray-50 py-20">
                <div className="site-container">
                    <p className="text-xs tracking-[0.2em] uppercase text-[#061E91] mb-3">Location</p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-10">오시는 길</h2>

                    <div className="grid lg:grid-cols-2 gap-8 items-start">
                        {/* Map */}
                        <div
                            ref={mapRef}
                            className="rounded-2xl overflow-hidden border border-slate-200 shadow-card aspect-4/3 lg:aspect-auto lg:h-105"
                        />

                        {/* Info */}
                        <div className="flex flex-col gap-5 lg:h-105">
                            {/* Address card */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
                                <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase mb-1">
                                    Address
                                </p>
                                <p className="text-lg font-bold text-slate-900 leading-snug">카카오 AI 캠퍼스</p>
                                <p className="text-slate-600 mt-1">경기도 용인시 수지구 호수로96번길 7</p>
                                <a
                                    href="https://kko.to/3ZKEtqZZsu"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-[#061E91] hover:underline"
                                >
                                    카카오맵에서 보기
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                        />
                                    </svg>
                                </a>
                            </div>

                            {/* Tab content */}
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col flex-1">
                                <div className="flex border-b border-slate-100">
                                    {TABS.map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                                                activeTab === tab
                                                    ? 'text-[#061E91] border-b-2 border-brand-blue -mb-px'
                                                    : 'text-slate-400 hover:text-slate-600'
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-6 overflow-y-auto">
                                    {activeTab === '대중교통' && (
                                        <div className="space-y-5">
                                            {TRANSIT_INFO.map(({ icon, label, lines }) => (
                                                <div key={label}>
                                                    <p className="text-sm font-semibold text-slate-700 mb-2">
                                                        {icon} {label}
                                                    </p>
                                                    <ul className="space-y-1.5">
                                                        {lines.map((line) => (
                                                            <li
                                                                key={line}
                                                                className="text-sm text-slate-600 flex items-start gap-2"
                                                            >
                                                                <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0" />
                                                                {line}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {activeTab === '주차 안내' && (
                                        <ul className="space-y-3">
                                            {PARKING_INFO.map((info) => (
                                                <li
                                                    key={info}
                                                    className="text-sm text-slate-600 flex items-start gap-2"
                                                >
                                                    <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-300 shrink-0" />
                                                    {info}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
