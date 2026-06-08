'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';
import FadeIn from './FadeIn';

const MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? 'ea2483e6644a046b9363b9c5f1a7c9a6';

export default function LocationSection() {
    const mapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if ((window as any).kakao) handleMapLoad();
    }, []);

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
            <section className="bg-white pt-20 pb-48">
                <div className="site-container">
                    <div className="grid lg:grid-cols-2 gap-12 items-stretch">
                        {/* Left: Contact info */}
                        <FadeIn>
                            <p className="text-xs tracking-[0.2em] uppercase text-[#061E91] mb-4">LOCATION</p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-4">
                                행사장 안내
                            </h2>
                            <p className="text-sm text-slate-500 leading-relaxed mb-8">
                                카카오 AI 캠퍼스에서 만나요. <br />
                                궁금한 점은 오픈카톡으로 남겨주시면 빠르게 답변드릴게요.
                            </p>

                            <div className="border-t border-slate-100">
                                <div className="flex items-start gap-6 py-4 border-b border-slate-100">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest w-10 pt-0.5 shrink-0">
                                        주소
                                    </span>
                                    <span className="text-sm text-slate-700">경기도 용인시 수지구 호수로96번길 7</span>
                                </div>
                                <div className="flex items-start gap-6 py-4 border-b border-slate-100">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest w-10 pt-0.5 shrink-0">
                                        장소
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-700">카카오 AI 캠퍼스</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Kakao AI Campus</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 mt-8">
                                <a
                                    href={'' /* TODO: 오픈카톡 링크 */}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2.5 bg-[#061E91] text-white text-sm font-semibold px-5 py-3 rounded-full hover:bg-[#0A2DB5] transition-colors"
                                >
                                    <span className="w-5 h-5 rounded-full bg-[#FAE100] flex items-center justify-center shrink-0">
                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#00001E">
                                            <path d="M12 3C6.477 3 2 6.925 2 11.765c0 3.01 1.738 5.655 4.368 7.24L5.2 21.93a.5.5 0 0 0 .719.543l3.975-2.193C10.538 20.42 11.26 20.53 12 20.53c5.523 0 10-3.925 10-8.765C22 6.925 17.523 3 12 3Z" />
                                        </svg>
                                    </span>
                                    오픈카톡 문의하기
                                </a>
                                <a
                                    href="https://kko.to/3ZKEtqZZsu"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 px-5 py-3 rounded-full border border-slate-200 hover:border-[#061E91] hover:text-[#061E91] transition-colors"
                                >
                                    카카오맵 길찾기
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
                        </FadeIn>

                        {/* Right: Map */}
                        <FadeIn delay={150} className="lg:h-full">
                            <div
                                ref={mapRef}
                                className="rounded-2xl overflow-hidden border border-slate-200 shadow-card w-full h-80 lg:h-full"
                            />
                        </FadeIn>
                    </div>
                </div>
            </section>
        </>
    );
}
