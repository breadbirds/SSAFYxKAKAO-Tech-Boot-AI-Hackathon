import { serverBaseUrl } from "@/lib/server-url";
import Footer from "@/app/components/Footer";
import QnAClient from "./components/QnAClient";

export interface Author {
  id: number;
  name: string;
}

export interface Question {
  id: number;
  content: string;
  answer: string | null;
  asked_by: Author;
  answered_by: Author | null;
  answered_at: string | null;
  created_at: string;
}

async function getQuestions(): Promise<Question[]> {
  try {
    const res = await fetch(`${serverBaseUrl}/api/v1/questions/`, { cache: "no-store" });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function QnAPage() {
  const questions = await getQuestions();

  return (
    <>
      <main className="min-h-screen bg-white pt-20">
        <section className="bg-white border-b border-slate-100 py-10 sm:py-16">
          <div className="site-container">
            <h1 className="text-4xl font-bold text-slate-900 mb-3">Q&amp;A</h1>
            <p className="text-slate-500 text-lg">운영진에게 궁금한 점을 남겨보세요</p>
          </div>
        </section>
        <section className="py-10 sm:py-16">
          <div className="site-container">
            <QnAClient initialQuestions={questions} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
