"use client";

import { useState } from "react";
import Footer from "@/app/components/Footer";

interface FaqItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: "해커톤 참가 자격은 어떻게 되나요?",
    a: "SSAFY 교육생 및 Kakao Tech Bootcamp 교육생이라면 누구나 참가할 수 있습니다.",
  },
  {
    q: "팀 구성은 어떻게 되나요?",
    a: "SSAFY와 Kakao Tech Bootcamp 교육생이 혼합된 팀으로 구성됩니다. 팀당 인원은 사전 공지를 참고해 주세요.",
  },
  {
    q: "산출물은 어떤 형식으로 제출하나요?",
    a: "산출물 제출 페이지에서 팀명, 제목, 설명, 서비스 URL 및 관련 파일을 업로드해 주세요. 이미지, PDF 등 다양한 형식을 지원합니다.",
  },
  {
    q: "제출 마감 이후에도 수정이 가능한가요?",
    a: "마감 이후에는 수정이 불가합니다. 제출 전 내용을 꼼꼼히 확인해 주세요.",
  },
  {
    q: "로그인은 어떤 계정으로 할 수 있나요?",
    a: "구글 또는 카카오 계정으로 로그인할 수 있습니다.",
  },
  {
    q: "심사 기준은 무엇인가요?",
    a: "주제 적합성, 완성도, 창의성, 발표력 등을 종합적으로 평가합니다. 자세한 심사 기준은 공지사항을 참고해 주세요.",
  },
  {
    q: "문의는 어디에 하면 되나요?",
    a: "운영진에게 직접 문의하거나 공지사항 게시판을 확인해 주세요.",
  },
];

function FaqAccordion({ item }: { item: FaqItem }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="border-b border-slate-100 last:border-0">
      <button
        className="w-full flex items-center justify-between gap-4 py-5 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="text-base font-semibold text-slate-900">{item.q}</span>
        <svg
          className={`shrink-0 w-5 h-5 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <p className="pb-5 text-sm text-slate-500 leading-relaxed">{item.a}</p>
      )}
    </li>
  );
}

export default function FaqPage() {
  return (
    <>
      <main className="min-h-screen bg-white pt-20">
        <section className="bg-white border-b border-slate-100 py-16">
          <div className="site-container">
            <h1 className="text-4xl font-bold text-slate-900 mb-3">FAQ</h1>
            <p className="text-slate-500 text-lg">자주 묻는 질문을 확인해 보세요</p>
          </div>
        </section>

        <section className="py-16">
          <div className="site-container max-w-2xl">
            <ul className="divide-y divide-slate-100 border border-slate-100 rounded-2xl px-6">
              {FAQ_ITEMS.map((item) => (
                <FaqAccordion key={item.q} item={item} />
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
