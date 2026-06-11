
export const metadata = {
    title: '개인정보 처리 방침 | SSAFY × Kakao Tech Bootcamp 해커톤',
};

export default function PrivacyPage() {
    return (
        <main className="bg-white min-h-screen pt-32 pb-16 px-4">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">개인정보 처리 방침</h1>
                <p className="text-sm text-slate-400 mb-10">최종 수정일: 2026년 6월 11일</p>

                <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-8">
                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">1. 수집하는 개인정보 항목</h2>
                        <p className="text-slate-600">
                            본 서비스는 소셜 로그인(카카오, Google) 과정에서 아래 항목을 수집합니다.
                        </p>
                        <ul className="mt-2 list-disc list-inside text-slate-600 space-y-1">
                            <li>이름(닉네임)</li>
                            <li>이메일 주소</li>
                            <li>소셜 계정 식별자(고유 ID)</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">2. 개인정보 수집·이용 목적</h2>
                        <ul className="list-disc list-inside text-slate-600 space-y-1">
                            <li>해커톤 참가자 본인 확인 및 계정 관리</li>
                            <li>출품작 제출 및 공지사항 서비스 제공</li>
                            <li>행사 운영 관련 안내 발송</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">3. 개인정보 보유·이용 기간</h2>
                        <p className="text-slate-600">
                            행사 종료 후 <strong>30일</strong> 이내에 수집된 개인정보를 파기합니다.
                            단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">4. 개인정보의 제3자 제공</h2>
                        <p className="text-slate-600">
                            수집된 개인정보는 원칙적으로 제3자에게 제공하지 않습니다.
                            다만, 이용자의 사전 동의가 있거나 법령에 따른 요구가 있는 경우는 예외로 합니다.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">5. 개인정보 처리 위탁</h2>
                        <p className="text-slate-600">
                            본 서비스는 원활한 서비스 제공을 위해 아래와 같이 개인정보 처리를 위탁합니다.
                        </p>
                        <div className="mt-2 overflow-x-auto">
                            <table className="w-full text-xs border-collapse border border-slate-200">
                                <thead>
                                    <tr className="bg-slate-50">
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">수탁업체</th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">위탁 업무</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">Kakao Corp.</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">카카오 소셜 로그인 인증</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">Google LLC</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">Google 소셜 로그인 인증</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">6. 이용자의 권리</h2>
                        <p className="text-slate-600">
                            이용자는 언제든지 본인의 개인정보 열람, 수정, 삭제 및 처리 정지를 요청할 수 있습니다.
                            요청은 아래 개인정보 보호책임자에게 연락하시기 바랍니다.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">7. 개인정보 보호책임자</h2>
                        <p className="text-slate-600">
                            개인정보와 관련한 문의·불만·피해 구제 사항은 아래 담당자에게 연락해 주세요.
                        </p>
                        <ul className="mt-2 list-disc list-inside text-slate-600 space-y-1">
                            <li>담당: SSAFY × Kakao Tech Bootcamp 해커톤 운영팀</li>
                            <li>이메일: 운영팀 오픈카톡 채널을 통해 문의</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-base font-semibold text-slate-800 mb-3">8. 방침 변경 안내</h2>
                        <p className="text-slate-600">
                            본 개인정보 처리 방침은 법령·정책 변경 또는 서비스 변경에 따라 수정될 수 있으며,
                            변경 시 본 페이지를 통해 공지합니다.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
}
