# Design System — SSAFY x Kakao Hackathon

## Colors

| Token            | HEX       | 용도                    |
| ---------------- | --------- | ----------------------- |
| brand-blue       | `#061E91` | Primary CTA, 강조       |
| brand-blue-hover | `#0A2DB5` | 호버                    |
| brand-blue-gray  | `#2D395A` | 카드 테두리             |
| brand-dark       | `#00001E` | Hero 배경               |
| brand-yellow     | `#FFF287` | 뱃지, 3D 오브젝트       |
| brand-rose       | `#FFA0C3` | 보조 포인트             |
| brand-pink       | `#FFC0FF` | 보조 포인트             |
| brand-lavender   | `#9A8FFF` | 그라데이션, 3D 오브젝트 |
| brand-sky        | `#64D0FF` | Eyebrow, 링크 호버      |

## Page Theme

- Hero only: `bg-[#00001E]` / text-white
- All other sections: `bg-white` / `text-gray-900`
- Section alternation: white → `bg-gray-50` → white

## Hero Layout

- Grid: `lg:grid-cols-2` (left: title / right: event card)
- 3D image: `absolute bottom-[-80px] left-[-40px] w-[560px] z-10` + `overflow-visible`
- **Next section must have `pt-40 lg:pt-48`** (bleed clearance)

## Key Components

### Hero Event Card

- `bg-[rgba(13,27,62,0.85)] backdrop-blur-xl border border-white/8 rounded-[32px] p-8`
- Row: `border-b border-white/7 py-4` / label: `text-xs tracking-widest text-white/40` / value: `text-right font-semibold text-white`

### Buttons

- Hero primary: `bg-[#061E91] rounded-full px-7 py-3 text-white`
- Hero ghost: `border border-white/25 rounded-full px-7 py-3 text-white hover:bg-white/10`
- Page primary: `bg-[#061E91] rounded-xl px-6 py-3 text-white`

### Nav (Hero)

- Default: transparent / Scrolled: `bg-[#00001E]/90 backdrop-blur-md`

### Eyebrow

- `text-xs tracking-[0.2em] uppercase text-brand-sky mb-4`

### Badge

- Yellow: `bg-[#FFF287]/20 text-[#B8A800] rounded-full px-3 py-1 text-xs font-semibold`
- Lavender: `bg-[#9A8FFF]/20 text-[#6B5FE0] rounded-full px-3 py-1 text-xs font-semibold`

## Typography

- Hero title: `text-5xl lg:text-7xl font-bold lowercase tracking-tight text-white`
- H1: `text-4xl font-bold` / H2: `text-2xl font-bold` / Body: `text-base`
- 한글 폰트: Pretendard / 영문: Geist

## Rules

1. 인라인 스타일 금지 → Tailwind만
2. 이미지 → `next/image` (bleed 이미지: `fill={false}` + 명시적 width/height)
3. 3D bleed 이미지 다음 섹션 `pt-40 lg:pt-48` 필수

## tailwind.config.ts

```ts
colors: { brand: { blue:'#061E91', 'blue-hover':'#0A2DB5', 'blue-gray':'#2D395A', dark:'#00001E', yellow:'#FFF287', rose:'#FFA0C3', pink:'#FFC0FF', lavender:'#9A8FFF', sky:'#64D0FF' } },
boxShadow: { 'card':'0 4px 24px rgba(0,0,0,0.06)', 'card-dark':'0 8px 48px rgba(0,0,30,0.6)', 'cta':'0 4px 16px rgba(6,30,145,0.4)' },
borderRadius: { '3xl': '32px' }
```
