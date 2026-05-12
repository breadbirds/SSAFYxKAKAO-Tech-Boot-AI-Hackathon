const benefits = [
    {
        icon: '🏆',
        title: '삼성전자 · 카카오 대표상',
        desc: '삼성전자와 카카오가 직접 수여하는 대표상 및 상금',
    },
    {
        icon: '🎖️',
        title: '정부 기관장상',
        desc: '정부 기관장상 및 상금·상품 수여',
    },
    {
        icon: '🎁',
        title: '본선 참가자 전원 굿즈',
        desc: '본선에 진출한 모든 참가자에게 특별 굿즈 제공',
    },
    {
        icon: '☁️',
        title: 'AI API 크레딧',
        desc: '본선 참가자 대상 AI API 크레딧 무상 제공',
    },
];

import FadeIn from './FadeIn';

export default function BenefitsSection() {
    return (
        <section className="bg-white py-32">
            <div className="site-container">
                <FadeIn className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">참가자 특전</h2>
                    <p className="text-slate-500 text-lg max-w-xl mx-auto">
                        본선 진출팀에게 주어지는 특별한 혜택
                    </p>
                </FadeIn>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {benefits.map((b, i) => (
                        <FadeIn key={b.title} delay={i * 100}>
                            <div className="p-6 rounded-2xl bg-slate-50 hover:bg-blue-50 hover:shadow-md transition-all group h-full">
                                <div className="text-4xl mb-4">{b.icon}</div>
                                <h3 className="text-base font-bold text-slate-900 mb-2 group-hover:text-blue-700">
                                    {b.title}
                                </h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{b.desc}</p>
                            </div>
                        </FadeIn>
                    ))}
                </div>
            </div>
        </section>
    );
}
