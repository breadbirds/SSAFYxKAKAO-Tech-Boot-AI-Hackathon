import Image from 'next/image';

export const metadata = {
    title: '개인정보처리방침 | SSAFY × Kakao Tech Bootcamp AI 해커톤',
};

function SectionHeader({ icon, alt, title }: { icon: string; alt: string; title: string }) {
    return (
        <div className="flex items-center gap-3 mb-3">
            <Image src={icon} alt={alt} width={36} height={36} className="shrink-0" unoptimized />
            <h2 className="text-base font-semibold text-slate-800">{title}</h2>
        </div>
    );
}

export default function PrivacyPage() {
    return (
        <main className="bg-white min-h-screen pt-32 pb-16 px-4 break-keep">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">개인정보처리방침</h1>
                <p className="text-sm text-slate-400 mb-2">SSAFY × Kakao Tech Bootcamp AI 해커톤</p>
                <p className="text-sm text-slate-400 mb-10">버전: v1.0 &nbsp;|&nbsp; 시행일자: 2026년 06월 11일</p>

                <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-8">
                    {/* 도입부 */}
                    <section>
                        <p className="text-slate-600">
                            ㈜삼성전자 및 카카오㈜는 정보주체의 자유와 권리 보호를 위해 『개인정보보호법』 및 관계
                            법령이 정한 바를 준수하여, 적법하게 개인정보를 처리하고 안전하게 관리하고 있습니다. 이에
                            『개인정보보호법』 제30조에 따라 정보주체에게 개인정보의 처리와 보호에 관한 절차 및 기준을
                            안내하고, 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 하기 위하여 다음과 같이
                            개인정보 처리방침을 수립·공개합니다.
                        </p>
                    </section>

                    {/* 주요 개인정보 처리 표시 (라벨링) */}
                    <section className="border border-slate-200 rounded-xl overflow-hidden">
                        {/* 라벨링 헤더 */}
                        <div className="bg-slate-50 border-b border-slate-200 py-3 text-center">
                            <h2 className="text-sm font-bold text-slate-800">주요 개인정보 처리 표시 (라벨링)</h2>
                        </div>
                        {/* 아이콘 그리드 */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-200">
                            {[
                                { icon: '/docx_images/image5.png', label: '일반 개인정보 수집' },
                                { icon: '/docx_images/image12.png', label: '개인정보의 처리 목적' },
                                { icon: '/docx_images/image13.png', label: '개인정보의 보유기간' },
                                { icon: '/docx_images/image14.png', label: '개인정보의 안전성' },
                            ].map(({ icon, label }) => (
                                <div key={label} className="flex flex-col items-center gap-2 bg-blue-50 p-5">
                                    <div className="h-14 flex items-center justify-center">
                                        <Image src={icon} alt={label} width={52} height={52} unoptimized />
                                    </div>
                                    <span className="text-xs text-center text-slate-600 font-medium leading-tight">{label}</span>
                                </div>
                            ))}
                        </div>
                        {/* ※ 주석 */}
                        <div className="border-t border-slate-200 px-4 py-2 bg-white">
                            <p className="text-slate-500 text-xs">
                                ※ 위 내용은 개인정보 처리방침의 주요 내용을 알기 쉽게 표기한 것입니다. 세부사항은 아래의
                                개인정보 처리방침 본문을 확인하시기 바랍니다.
                            </p>
                        </div>
                        {/* 목차 */}
                        <div className="border-t border-slate-200 px-4 py-4 bg-white">
                            <p className="text-sm font-bold underline text-slate-800 mb-3">
                                SSAFY × Kakao Tech Bootcamp AI 해커톤의 개인정보처리방침은 다음과 같은 내용을 담고 있습니다.
                            </p>
                            <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                                {[
                                    { icon: '/docx_images/image5.png',  label: '수집하는 개인정보의 처리목적, 처리 항목, 보유 및 이용기간' },
                                    { icon: '/docx_images/image19.png', label: '개인정보보호책임자 및 고객서비스 담당부서' },
                                    { icon: '/docx_images/image7.png',  label: '개인정보의 제3자 제공' },
                                    { icon: '/docx_images/image8.png',  label: '개인정보 처리방침의 변경' },
                                    { icon: '/docx_images/image9.png',  label: '개인정보의 파기절차 및 방법' },
                                    { icon: '/docx_images/image14.png', label: '개인정보의 안전성 확보조치' },
                                    { icon: '/docx_images/image15.png', label: '정보주체와 법정대리인의 권리·의무 및 행사방법' },
                                ].map(({ icon, label }) => (
                                    <div key={label} className="flex items-center gap-2">
                                        <Image src={icon} alt={label} width={22} height={22} unoptimized className="shrink-0" />
                                        <span className="text-xs text-slate-600">{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 1. 수집하는 개인정보 */}
                    <section>
                        <SectionHeader
                            icon="/docx_images/image5.png"
                            alt="개인정보 수집"
                            title="1. 수집하는 개인정보의 처리목적, 처리 항목, 보유 및 이용기간"
                        />
                        <h3 className="text-sm font-semibold text-slate-700 mb-2">① 개인정보 처리 내용</h3>
                        <p className="text-slate-600 mb-3">[정보주체의 동의를 받아 처리하는 개인정보 항목]</p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs border-collapse border border-slate-200">
                                <thead>
                                    <tr className="bg-slate-50">
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            법적 근거
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            구분
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            필수여부
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            처리 항목
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            처리 목적
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            처리 및 보유기간
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            개인정보 보호법 제15조 제1항 제1호 (동의)
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">기본정보</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">필수</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            이름, 전화번호, 이메일 주소
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            SSAFY × Kakao Tech Bootcamp AI 해커톤 행사 운영
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            행사 종료 후 5년
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            개인정보 보호법 제15조 제1항 제1호 (동의)
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">사진/영상</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">필수</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            본인이 촬영된 사진/영상
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            <ul className="space-y-0.5 list-disc list-inside">
                                                <li>삼성전자 사회공헌 활동 소개</li>
                                                <li>SSAFY 공식 홈페이지, 유튜브, 인스타그램, 기타 공식 SNS</li>
                                                <li>삼성전자 뉴스룸 (유튜브, SNS 등)</li>
                                                <li>카카오 사회공헌 활동 소개</li>
                                                <li>카카오테크 부트캠프 공식 홈페이지, 유튜브, 인스타그램, 기타 공식 SNS</li>
                                                <li>카카오 및 카카오 ESG 공식 채널 (유튜브, SNS 등)</li>
                                                <li>행사 운영</li>
                                                <li>언론사 보도자료</li>
                                                <li>홍보 영상 및 홍보물</li>
                                                <li>사업 성과 보고자료</li>
                                            </ul>
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            행사 종료 후 5년
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* 2. 제3자 제공 */}
                    <section>
                        <SectionHeader
                            icon="/docx_images/image7.png"
                            alt="제3자 제공"
                            title="2. 개인정보의 제3자 제공"
                        />
                        <p className="text-slate-600 mb-3">
                            ㈜삼성전자 및 카카오㈜는 법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한
                            경우 정보주체의 동의 없이 관계기관에 개인정보를 제공할 수 있습니다. (법적 근거: 개인정보
                            보호법 제17조 제1항 제2호 및 같은 법 제15조 제1항 제2호)
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs border-collapse border border-slate-200">
                                <thead>
                                    <tr className="bg-slate-50">
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            관련 근거
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            제공받는 자
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            제공목적
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            제공 항목
                                        </th>
                                        <th className="border border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">
                                            보유 및 이용기간
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            형사소송법 제106조, 제113조 내지 제115조, 제219조, 통신비밀보호법 제13조,
                                            제13조의2, 제15조의2
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            경찰, 검찰, 법원
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            압수·수색·검증 영장을 통한 요청 또는 통신사실 확인 자료 요청 대응
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            요청 범위의 정보
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            관련 법령에서 정하고 있는 바에 따름
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            민사소송법 제344조
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">법원</td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            법원 제출 명령에 대한 이행
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            요청 범위의 정보
                                        </td>
                                        <td className="border border-slate-200 px-3 py-2 text-slate-600">
                                            관련 법령에서 정하고 있는 바에 따름
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="text-slate-500 text-xs mt-3">
                            ※ 재난, 감염병, 급박한 생명·신체 위험을 초래하는 사건·사고, 급박한 재산 손실 등의 긴급사항이
                            발생하는 경우 정보주체의 동의 없이 개인정보를 제공할 수 있습니다. (법적 근거: 개인정보
                            보호법 제17조 제1항 제2호 및 같은 법 제15조 제1항 제5호)
                        </p>
                        <p className="text-slate-500 text-xs mt-1">
                            자세한 사항은{' '}
                            <a
                                href="https://www.pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS217&mCode=D010030000&nttId=7641"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-slate-700"
                            >
                                긴급상황 시 개인정보 처리 및 보호수칙
                            </a>
                            을 확인하시기 바랍니다.
                        </p>
                    </section>

                    {/* 3. 파기 */}
                    <section>
                        <SectionHeader
                            icon="/docx_images/image9.png"
                            alt="개인정보 파기"
                            title="3. 개인정보의 파기절차 및 방법"
                        />
                        <h3 className="text-sm font-semibold text-slate-700 mb-2">① 파기 절차</h3>
                        <p className="text-slate-600 mb-1">
                            ㈜삼성전자 및 카카오㈜는 원칙적으로 개인정보 수집 및 이용목적이 달성된 후에는 해당 정보를
                            지체 없이 파기합니다.
                        </p>
                        <p className="text-slate-600 mb-1">
                            단, 관련 법령의 규정에 의하여 보관하여야 하는 경우, 법령에 따른 보관기간 동안 일시 저장한 후
                            파기합니다.
                        </p>
                        <p className="text-slate-600 mb-3">
                            이때에도 ㈜삼성전자 및 카카오㈜는 보관하는 개인정보를 다른 목적으로 이용하지 않습니다.
                        </p>
                        <p className="text-slate-500 text-xs mb-4">
                            ※ 다른 법령에 따라 보존하는 개인정보의 항목과 보존 근거는 &lsquo;수집하는 개인정보의
                            처리목적, 처리 항목, 보유 및 이용기간&rsquo;에서 확인 가능합니다.
                        </p>
                        <h3 className="text-sm font-semibold text-slate-700 mb-2">② 파기 방법</h3>
                        <p className="text-slate-600">
                            ㈜삼성전자 및 카카오㈜는 종이에 출력된 개인정보는 분쇄기로 분쇄하거나 소각을 통하여
                            파기하고, 전자적 파일 형태로 저장된 개인정보는 기록을 재생할 수 없는 기술적 방법을 사용하여
                            삭제합니다.
                        </p>
                    </section>

                    {/* 4. 안전성 확보조치 */}
                    <section>
                        <SectionHeader
                            icon="/docx_images/image14.png"
                            alt="안전성 확보"
                            title="4. 개인정보의 안전성 확보조치"
                        />
                        <p className="text-slate-600 mb-3">
                            ㈜삼성전자 및 카카오㈜는 다음과 같이 안전성 확보에 필요한 기술적, 관리적, 물리적 조치를 하고
                            있습니다.
                        </p>
                        <ul className="space-y-3 text-slate-600">
                            <li>
                                <span className="font-semibold">① 내부관리계획의 수립 및 시행</span>
                                <p className="mt-1">
                                    ㈜삼성전자 및 카카오㈜의 내부관리계획을 수립하여 개인정보 보호를 위해 실행합니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">② 개인정보 보호 담당자의 최소화 및 교육</span>
                                <p className="mt-1">
                                    개인정보를 보호하는 담당자를 지정하고 최소화하여 개인정보를 관리하는 대책을 시행하고
                                    있습니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">③ 개인정보에 대한 접근 제한</span>
                                <p className="mt-1">
                                    개인정보를 처리하는 데이터베이스시스템에 대한 접근권한의 부여, 변경, 말소를 통하여
                                    개인정보에 대한 접근통제를 위하여 필요한 조치를 하고 있으며 침입차단시스템을
                                    이용하여 외부로부터의 무단 접근을 통제하고 있습니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">④ 접속기록의 보관 및 위변조 방지</span>
                                <p className="mt-1">
                                    개인정보처리시스템에 접속한 기록(웹 로그, 요약정보 등)을 최소 2년 이상 보관,
                                    관리하고 있으며, 접속 기록이 위변조 및 도난, 분실되지 않도록 보안기능을 사용하고
                                    있습니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">⑤ 개인정보의 암호화</span>
                                <p className="mt-1">
                                    개인정보는 암호화되어 저장 및 관리되고 있습니다. 또한 중요한 데이터는 저장 및 전송
                                    시 암호화하여 사용하는 등의 별도 보안기능을 사용하고 있습니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">⑥ 해킹 등에 대비한 기술적 대책</span>
                                <p className="mt-1">
                                    ㈜삼성전자 및 카카오㈜는 해킹이나 컴퓨터 바이러스 등에 의한 개인정보 유출 및 훼손을
                                    막기 위하여 보안프로그램을 설치하고 주기적인 갱신·점검을 하며 외부로부터 접근이
                                    통제된 구역에 시스템을 설치하고 기술적·물리적으로 감시 및 차단하고 있습니다. 또한
                                    네트워크 트래픽의 통제(Monitoring)는 물론 불법적으로 정보를 변경하는 등의 시도를
                                    탐지하고 있습니다.
                                </p>
                            </li>
                            <li>
                                <span className="font-semibold">⑦ 비인가자에 대한 출입 통제</span>
                                <p className="mt-1">
                                    개인정보를 보관하고 있는 개인정보시스템의 물리적 보관 장소를 별도로 두고 이에 대해
                                    출입통제 절차를 수립, 운영하고 있습니다.
                                </p>
                            </li>
                        </ul>
                    </section>

                    {/* 5. 정보주체 권리 */}
                    <section>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1.5 shrink-0">
                                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                    <Image src="/docx_images/image15.png" alt="권리 행사" width={32} height={32} unoptimized className="m-0! block w-full h-full object-contain" />
                                </div>
                                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                    <Image src="/docx_images/image17.png" alt="법정대리인" width={32} height={32} unoptimized className="m-0! block w-full h-full object-contain" />
                                </div>
                            </div>
                            <h2 className="text-base font-semibold text-slate-800">
                                5. 정보주체와 법정대리인의 권리·의무 및 행사방법
                            </h2>
                        </div>
                        <p className="text-slate-600 mb-3">
                            정보주체는 언제든지 개인정보 열람, 정정·삭제, 처리정지, 동의 철회 등을 ㈜삼성전자 및
                            카카오㈜에 요청할 수 있습니다. 단, 개인정보 보호법 등 관련 법령에 따라 일부 권리 행사가
                            제한될 수 있습니다.
                        </p>
                        <ul className="space-y-2 text-slate-600">
                            <li>
                                ① 정보주체는 언제든지 개인정보 처리의 정지를 요청할 수 있으며, 법률에 특별한 규정이 있는
                                등의 경우에는 처리정지 요청을 거부할 수 있습니다.
                            </li>
                            <li>
                                ② ㈜삼성전자 및 카카오㈜는 정보주체의 권리 또는 의무에 중대한 영향을 미치는 자동화된
                                결정을 하지 않습니다.
                            </li>
                            <li>③ ㈜삼성전자 및 카카오㈜는 만 14세 미만 아동을 대상으로 서비스를 제공하지 않습니다.</li>
                        </ul>
                    </section>

                    {/* 6. 보호책임자 */}
                    <section>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1.5 shrink-0">
                                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                    <Image src="/docx_images/image19.png" alt="개인정보보호책임자" width={32} height={32} unoptimized className="m-0! block w-full h-full object-contain" />
                                </div>
                                <div className="w-8 h-8 flex items-center justify-center shrink-0">
                                    <Image src="/docx_images/image18.png" alt="고객서비스" width={32} height={32} unoptimized className="m-0! block w-full h-full object-contain" />
                                </div>
                            </div>
                            <h2 className="text-base font-semibold text-slate-800">
                                6. 개인정보 보호책임자 및 고객서비스 담당부서
                            </h2>
                        </div>
                        <p className="text-slate-600 mb-3">
                            ㈜삼성전자 및 카카오㈜는 정보주체의 개인정보를 보호하고 개인정보와 관련된 불편사항을
                            개선하기 위해 개인정보 보호책임자 및 고객서비스 담당부서를 지정하고 있습니다.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <div className="flex gap-3 bg-slate-50 rounded-lg p-4">
                                <Image
                                    src="/docx_images/image19.png"
                                    alt="CPO"
                                    width={40}
                                    height={40}
                                    className="shrink-0 self-start"
                                    unoptimized
                                />
                                <div>
                                    <p className="font-semibold text-slate-700 mb-1">① 개인정보 보호책임자</p>
                                    <p className="text-slate-600">전화: 1588-4730</p>
                                    <p className="text-slate-600">이메일: privacy.sec@samsung.com</p>
                                </div>
                            </div>
                            <div className="flex gap-3 bg-slate-50 rounded-lg p-4">
                                <Image
                                    src="/docx_images/image18.png"
                                    alt="고객서비스"
                                    width={40}
                                    height={40}
                                    className="shrink-0 self-start"
                                    unoptimized
                                />
                                <div>
                                    <p className="font-semibold text-slate-700 mb-1">② 고객서비스 담당자</p>
                                    <p className="text-slate-600">전화: 02-3429-5100</p>
                                    <p className="text-slate-600">이메일: ssafy@ssafy.com</p>
                                </div>
                            </div>
                        </div>
                        <p className="text-slate-600 mb-3">
                            정보주체께서는 ㈜삼성전자 및 카카오㈜의 서비스를 이용하시며 발생하는 모든 개인정보보호 관련
                            민원을 개인정보보호책임자 혹은 고객서비스 담당부서로 신고하실 수 있습니다. ㈜삼성전자 및
                            카카오㈜는 정보주체의 신고사항에 대해 신속하게 충분한 답변을 드릴 것입니다.
                        </p>
                        <p className="text-slate-600 mb-2">
                            기타 개인정보침해에 대한 신고나 상담이 필요하신 경우에는 아래 기관에 문의하시기 바랍니다.
                        </p>
                        <ul className="list-disc list-inside text-slate-600 space-y-1">
                            <li>개인정보침해신고센터 (privacy.kisa.or.kr / 118)</li>
                            <li>개인정보분쟁조정위원회 (www.kopico.go.kr / 1833-6972)</li>
                            <li>대검찰청 사이버수사과 (www.spo.go.kr / 1301)</li>
                            <li>경찰청 사이버범죄 신고시스템 (ecrm.police.go.kr / 182)</li>
                        </ul>
                    </section>

                    {/* 7. 방침 변경 */}
                    <section>
                        <SectionHeader
                            icon="/docx_images/image8.png"
                            alt="방침 변경"
                            title="7. 개인정보 처리방침의 변경"
                        />
                        <p className="text-slate-600">
                            현 개인정보처리방침 내용의 변경이 필요한 경우, ㈜삼성전자 및 카카오㈜는 개인정보처리방침
                            개정 최소 7일 전부터 홈페이지의 &lsquo;공지사항&rsquo;을 통하여 내용을 고지합니다.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
}
