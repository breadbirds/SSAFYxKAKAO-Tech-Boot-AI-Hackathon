# Design System
> SSAFY x Kakao Tech Bootcamp AI Hackathon

---

## 1. Visual Concept

### 핵심 무드
- **다크 우주 배경 + 3D 오브젝트 Bleed** 구조
- 배경: 딥 네이비(`#00001E`) + 기하학 라인 패턴
- 전면: 컬러풀한 3D 버블/오브젝트 이미지가 Hero 하단-왼쪽 경계를 넘어 흘러넘침(bleed)
- 우측: 반투명 다크 카드 (이벤트 세부 정보)
- 전체 분위기: 테크 × 창의 × 팝아트 에너지

### 3D Image Bleed 규칙
```
- 이미지 위치: Hero 섹션 좌하단
- overflow: visible (섹션 경계 밖으로 나옴)
- 이미지 하단이 Hero 아래 섹션과 겹침 (약 80~120px)
- 이미지 크기: 데스크탑 기준 약 560px 너비
- z-index: Hero 콘텐츠보다 위, 다음 섹션보다 위
- 다음 섹션 상단 padding-top: 최소 160px (이미지 bleed 영역 확보)
```

---

## 2. Color Palette

### Brand Colors (Key Visual)

| Name         | HEX       | RGB              | 용도                              |
|--------------|-----------|------------------|-----------------------------------|
| Blue         | `#061E91` | 6, 30, 145       | Primary CTA, 강조 버튼            |
| Blue Gray    | `#2D395A` | 45, 57, 90       | 카드 테두리, 보조 요소             |
| Space Blue   | `#00001E` | 0, 0, 30         | Hero 배경                         |
| White        | `#FFFFFF` | 255, 255, 255    | 일반 페이지 배경, 텍스트           |
| Lemon Yellow | `#FFF287` | 255, 242, 135    | 3D 오브젝트 컬러, 포인트 뱃지     |
| Rose         | `#FFA0C3` | 255, 160, 195    | 3D 오브젝트 컬러, 보조 포인트     |
| Pink         | `#FFC0FF` | 255, 192, 255    | 3D 오브젝트 컬러, 보조 포인트     |
| Lavender     | `#9A8FFF` | 154, 143, 255    | 3D 오브젝트 컬러, 그라데이션      |
| Sky Blue     | `#64D0FF` | 100, 208, 255    | 3D 오브젝트 컬러, 링크 호버       |

> 파스텔 5색(Yellow, Rose, Pink, Lavender, Sky)은 3D 이미지 속 오브젝트 컬러와 동일 —
> UI 배지·태그에 사용 시 이미지와 자연스럽게 연결됨

### 페이지별 색상 전략

| 영역              | Background              | Text       | Accent               |
|-------------------|-------------------------|------------|----------------------|
| Hero Section      | `#00001E`               | `#FFFFFF`  | `#061E91`, `#9A8FFF` |
| Hero 이벤트 카드  | `rgba(13,27,62,0.85)`   | `#FFFFFF`  | `#9A8FFF`, `#64D0FF` |
| 일반 페이지       | `#FFFFFF`               | `#111827`  | `#061E91`            |
| 일반 카드         | `#F9FAFB`               | `#111827`  | `#061E91`            |
| 섹션 구분 배경    | `#F3F4F6`               | `#111827`  | —                    |

### tailwind.config.ts 컬러 추가

```ts
colors: {
  brand: {
    blue:        '#061E91',
    'blue-hover':'#0A2DB5',
    'blue-gray': '#2D395A',
    dark:        '#00001E',
    yellow:      '#FFF287',
    rose:        '#FFA0C3',
    pink:        '#FFC0FF',
    lavender:    '#9A8FFF',
    sky:         '#64D0FF',
  }
}
```

---

## 3. Typography

```ts
// app/layout.tsx — next/font
import { Geist } from 'next/font/google'
// 한글: Pretendard (로컬) 또는 Noto Sans KR
```

| Role        | Size      | Weight | Line Height | 용도                          |
|-------------|-----------|--------|-------------|-------------------------------|
| Display     | 56–72px   | 700    | 1.0–1.1     | Hero 메인 타이틀 (영문 소문자) |
| H1          | 40px      | 700    | 1.2         | 섹션 대제목                   |
| H2          | 28px      | 700    | 1.3         | 카드 제목, 소제목              |
| H3          | 20px      | 600    | 1.4         | 항목 제목                     |
| Body Large  | 18px      | 400    | 1.7         | 리드 텍스트                   |
| Body        | 16px      | 400    | 1.7         | 본문                          |
| Caption     | 13px      | 400    | 1.5         | 메타 정보                     |
| Label       | 11–12px   | 600    | 1.4         | 뱃지, 태그, eyebrow           |

**Hero 타이포 특이사항**
- 영문 소문자 전용: `ssafy x kakao ai hackathon`
- `lowercase` CSS 또는 직접 소문자 입력
- 자간: `tracking-tight` (-0.02em)

---

## 4. Spacing

| Token | Value | Tailwind |
|-------|-------|----------|
| xs    | 4px   | `p-1`    |
| sm    | 8px   | `p-2`    |
| md    | 16px  | `p-4`    |
| lg    | 24px  | `p-6`    |
| xl    | 40px  | `p-10`   |
| 2xl   | 64px  | `p-16`   |
| 3xl   | 96px  | `p-24`   |

| 레이아웃 요소             | 값                                    |
|--------------------------|---------------------------------------|
| Container 최대폭          | `1280px`                             |
| Container padding         | `px-6` (mobile) / `px-12` (desktop) |
| Hero min-height           | `100vh`                              |
| Hero section padding-top  | `pt-32` (nav 높이 확보)              |
| **다음 섹션 padding-top** | **`pt-40 lg:pt-48`** (3D bleed 확보) |

---

## 5. Border Radius

| Token | Value  | Tailwind         | 용도               |
|-------|--------|------------------|--------------------|
| sm    | 6px    | `rounded`        | 인풋, 태그         |
| md    | 12px   | `rounded-xl`     | 버튼               |
| lg    | 20px   | `rounded-2xl`    | 일반 카드          |
| xl    | 32px   | `rounded-[32px]` | Hero 이벤트 카드   |
| full  | 9999px | `rounded-full`   | pill 버튼, 배지    |

---

## 6. Shadows & Effects

```ts
// tailwind.config.ts
boxShadow: {
  'card':      '0 4px 24px rgba(0,0,0,0.06)',
  'card-dark': '0 8px 48px rgba(0,0,30,0.6)',
  'cta':       '0 4px 16px rgba(6,30,145,0.4)',
  'glow-blue': '0 0 40px rgba(6,30,145,0.3)',
  'glow-soft': '0 0 60px rgba(154,143,255,0.15)',
}
```

**Hero 배경 효과**
```
- 대각선 라인 패턴: SVG background-image, opacity 0.08~0.12
- 기하학 파편(사선 타원): absolute 배치, brand.blue + brand.lavender, opacity 0.3~0.5
- 떠다니는 원형 도트: opacity 0.15~0.25
- 모두 pointer-events-none, select-none
```

**3D 이미지 CSS**
```css
/* HeroImage 컴포넌트 — 데스크탑 */
position: absolute;
bottom: -80px;
left: -40px;
width: 560px;
z-index: 10;
filter: drop-shadow(0 20px 60px rgba(0,0,30,0.5));

/* 모바일: 중앙 하단 bleed */
@media (max-width: 1023px) {
  width: 380px;
  left: 50%;
  transform: translateX(-50%);
  bottom: -60px;
}
```

---

## 7. Component Tokens

### Buttons

```
Primary CTA (Hero):
  bg: #061E91  →  hover: #0A2DB5
  text: white
  radius: rounded-full
  padding: px-7 py-3
  shadow: shadow-cta

Secondary / Ghost (Hero):
  bg: transparent
  border: 1px solid rgba(255,255,255,0.25)
  text: white
  radius: rounded-full
  padding: px-7 py-3
  hover: bg-white/10

Primary (일반 페이지):
  bg: #061E91  →  hover: #0A2DB5
  text: white
  radius: rounded-xl
  padding: px-6 py-3

Ghost (일반 페이지):
  bg: transparent
  border: 1px solid #E5E7EB
  text: #111827
  radius: rounded-xl
```

### Hero 이벤트 카드

```
컨테이너:
  bg: rgba(13,27,62,0.85)
  backdrop-filter: blur(20px)
  border: 1px solid rgba(255,255,255,0.08)
  border-radius: rounded-[32px]
  padding: p-8
  shadow: shadow-card-dark

헤더:
  eyebrow: "EVENT DETAILS"  →  text-xs tracking-[0.2em] text-white/50
  live dot: w-2 h-2 rounded-full bg-green-400 animate-pulse

타이틀:
  "해커톤 세부 사항"  →  text-2xl font-bold text-white

테이블 행:
  border-bottom: 1px solid rgba(255,255,255,0.07)
  padding: py-4
  label: text-xs tracking-widest uppercase text-white/40
  value: text-right font-semibold text-white text-sm

버튼 그룹:
  Primary: bg-[#061E91] rounded-full px-6 py-2.5  →  "참가 신청 →"
  Ghost:   border border-white/20 rounded-full px-6 py-2.5  →  "안내 PDF"
```

### Navigation

```
Hero nav:
  bg: transparent
  스크롤 시: bg-[#00001E]/90 + backdrop-blur-md
  height: h-16
  로고: "• SSAFY × KAKAO · 2026"  →  text-sm text-white
  링크: text-sm text-white/70  →  active: text-white font-medium
  CTA: border border-white/30 rounded-full text-sm px-5 py-2
```

### Eyebrow Label

```
내용: "2026 · AI HACKATHON"
스타일: text-xs tracking-[0.2em] uppercase text-brand-sky
margin-bottom: mb-4
```

### Badge / Tag (일반 페이지)

```
Yellow:   bg-[#FFF287]/20  text-[#B8A800]  rounded-full px-3 py-1 text-xs font-semibold
Lavender: bg-[#9A8FFF]/20  text-[#6B5FE0]  rounded-full px-3 py-1 text-xs font-semibold
Sky:      bg-[#64D0FF]/20  text-[#0088B8]  rounded-full px-3 py-1 text-xs font-semibold
```

---

## 8. Layout Structure

### Hero Section DOM 구조

```
<section>  ← min-h-screen bg-[#00001E] relative overflow-visible
  │
  ├─ <Nav />  ← fixed top-0 z-50
  │
  ├─ <배경 레이어>  ← absolute inset-0 pointer-events-none z-0
  │    ├─ SVG 라인 패턴 (opacity-10)
  │    ├─ 기하학 파편 도형들 (absolute, brand colors)
  │    └─ 떠다니는 원형 도트들
  │
  ├─ <콘텐츠 그리드>  ← relative z-10 container pt-32 pb-24
  │    └─ grid lg:grid-cols-2 gap-12 items-center
  │         ├─ <좌측>
  │         │    ├─ Eyebrow "2026 · AI HACKATHON"
  │         │    └─ Display Title (2줄)
  │         └─ <우측>
  │              └─ 이벤트 상세 카드
  │
  └─ <HeroImage />  ← absolute bottom-[-80px] left-[-40px] z-10
       └─ next/image  (3D 오브젝트, overflow bleed)

<다음 섹션>  ← pt-40 lg:pt-48  ← bleed 공간 확보 필수
```

---

## 9. Breakpoints

| 구간          | Hero 레이아웃                                    | 일반 레이아웃 |
|--------------|--------------------------------------------------|--------------|
| mobile ~767  | 1col, 타이틀 → 카드 → 이미지 중앙 하단 bleed     | 1col         |
| tablet 768~  | 1col, 이미지 크기 축소 (width: 380px)            | 2col         |
| desktop 1024+| 2col 분할 (타이틀+이미지 좌 / 카드 우)           | 2~3col       |

---

## 10. 전체 tailwind.config.ts

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue:        '#061E91',
          'blue-hover':'#0A2DB5',
          'blue-gray': '#2D395A',
          dark:        '#00001E',
          yellow:      '#FFF287',
          rose:        '#FFA0C3',
          pink:        '#FFC0FF',
          lavender:    '#9A8FFF',
          sky:         '#64D0FF',
        },
      },
      boxShadow: {
        'card':      '0 4px 24px rgba(0,0,0,0.06)',
        'card-dark': '0 8px 48px rgba(0,0,30,0.6)',
        'cta':       '0 4px 16px rgba(6,30,145,0.4)',
        'glow-blue': '0 0 40px rgba(6,30,145,0.3)',
        'glow-soft': '0 0 60px rgba(154,143,255,0.15)',
      },
      borderRadius: {
        '3xl': '32px',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## 11. 디자인 원칙 요약

1. **Hero만 다크**, 이하 전 섹션 흰색 배경
2. **3D 이미지 bleed**: Hero 좌하단 `absolute bottom-[-80px]` + `overflow-visible`
3. **다음 섹션은 반드시 `pt-40 lg:pt-48`** — bleed 이미지 공간 확보
4. 파스텔 5색은 3D 이미지 컬러와 매칭 → UI 배지에 그대로 활용
5. 인라인 스타일 금지 → **Tailwind 클래스만**
6. 이미지는 항상 **`next/image`** 사용, bleed 이미지는 `fill={false}` + 명시적 width/height
