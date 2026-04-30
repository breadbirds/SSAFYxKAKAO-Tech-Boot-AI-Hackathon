<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 프로젝트 개요

SSAFY × KakaoTech 해커톤 공지 및 산출물 제출 사이트. 주최측과 참가자가 함께 사용.

## 목표
- 반응형 (모바일 대응)
- 동시 접속 약 100명 수용 (성능 최적화)
- 해커톤 참가자 플로우 중심 UX
- 보안 중요

## 주요 기능
1. 해커톤 산출물 제출 (이미지, 텍스트)
2. 공지사항 게시판
3. 구글·카카오 OAuth 로그인
4. 메인 페이지

## 역할 분담
- 이 레포: 프론트엔드 (Next.js)
- 백엔드: FastAPI (Python), 별도 레포

## 기술 스택
- Next.js 16 (App Router)
- React 19
- TailwindCSS v4
- TanStack Query v5
- Axios
