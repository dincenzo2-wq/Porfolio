---
name: Trần Quốc Vinh — Midnight Aurora
description: Black-canvas cinematic portfolio for filmmaker Trần Quốc Vinh, led by an Inter-typeset aurora hero card, a separate real showreel stage and bento proof cards, with electric blue as the single functional accent and the cream mascot sticker as the one warm object.
colors:
  background: "#000000"
  surface: "#0f0f10"
  raised: "#1c1d1f"
  tint-navy: "#030719"
  tint-ocean: "#001b33"
  media: "#030719"
  text: "#ffffff"
  text-secondary: "#b8babf"
  text-muted: "#888b91"
  hairline: "rgba(255,255,255,0.10)"
  hairline-strong: "rgba(255,255,255,0.20)"
  border-control: "rgba(255,255,255,0.16)"
  accent: "#0088ff"
  accent-hover: "#2b9bff"
  accent-bright: "#4da6ff"
  accent-soft: "rgba(0,136,255,0.12)"
  accent-border: "rgba(0,136,255,0.34)"
  lavender: "#b855e7"
  success: "#4ade80"
  warning: "#fbbf24"
  danger: "#ff8a8a"
  aurora: "linear-gradient(180deg, #000000 0.85%, #112d72 33.4%, #4b52aa 49.68%, #a887dc 70.84%, #e6c4e7 95.8%, #fcdbef 107.19%)"
  nav-glass: "rgba(15,15,16,0.72)"
  nav-glass-scrolled: "rgba(15,15,16,0.90)"
typography:
  family: "Inter"
  subsets: "vietnamese + latin"
  scale:
    meta: "12px"
    small: "14px"
    body: "16px"
    lead: "16px"
    subtitle: "20px"
    title: "28px"
    section: "clamp(28px, 4.4vw, 48px)"
    hero: "clamp(44px, 9.5vw, 120px)"
    quote: "28px"
  roles:
    hero:
      font: "Inter"
      weight: 600
      lineHeight: 0.94
      letterSpacing: "-0.045em"
    section:
      font: "Inter"
      weight: 600
      lineHeight: 1.06
      letterSpacing: "-0.05em"
    title:
      font: "Inter"
      weight: 600
      lineHeight: 1.15
      letterSpacing: "-0.035em"
    subtitle:
      font: "Inter"
      weight: 600
      lineHeight: 1.3
      letterSpacing: "-0.02em"
    quote:
      font: "Inter"
      weight: 500
      lineHeight: 1.28
      letterSpacing: "-0.035em"
    lead:
      font: "Inter"
      weight: 400
      lineHeight: 1.6
      letterSpacing: "-0.01em"
    body:
      font: "Inter"
      weight: 400
      lineHeight: 1.65
    small:
      font: "Inter"
      weight: 400–600
      lineHeight: 1.5
    meta:
      font: "Inter"
      weight: 400–600
      lineHeight: 1.4
rounded:
  control: "9px"
  chip: "999px"
  media: "16px"
  hero-card: "24px"
  card: "24px"
  sheet: "24px"
spacing:
  gap: "16px"
  card-padding-mobile: "20px"
  card-padding-tablet: "28px"
  card-padding-desktop: "32px"
  section-mobile: "64px"
  section-tablet: "80px"
  section-desktop: "96px"
components:
  button-primary:
    backgroundColor: "#ffffff"
    textColor: "#000000"
    rounded: "9px (pill in the floating nav)"
    height: "44px"
    font: "Inter 14px / 600"
    shadow: "none"
  button-secondary:
    backgroundColor: "rgba(255,255,255,0.05)"
    border: "1px solid rgba(255,255,255,0.16)"
    textColor: "#ffffff"
    rounded: "9px"
    height: "44px"
  chip-filter:
    default: "rgba(255,255,255,0.03) fill, white/10 hairline, #b8babf label"
    selected: "#0088ff fill, #0a0a0b label (flat, no shadow, 5.62:1 contrast)"
  button-primary-hover: "#e6e6ea"
  field:
    backgroundColor: "#1c1d1f"
    border: "1px solid rgba(255,255,255,0.16)"
    rounded: "9px"
    focus: "#0088ff border + 3px rgba(0,136,255,0.22) ring"
  nav:
    surface: "floating glass pill, rgba(15,15,16,0.72) → 0.90 when scrolled"
    logo: "cream mascot mark 44px"
  cards:
    surface: "#0f0f10, #030719 or #001b33"
    border: "1px solid rgba(255,255,255,0.10)"
    rounded: "24px"
  logo-sticker:
    use: "cream mascot; the one warm object. Mascot-only mark in header, full sticker in footer/loading."
---

# Design System: Trần Quốc Vinh — Midnight Aurora

> **Brand source of truth:** the name and mark are CMS data (`/admin → Thương hiệu`), not
> hard-coded. This document describes the shipped default (the cream mascot mark). The live
> deployment currently uses **Vt production** with a letter-V mark, so on-screen brand
> strings are expected to differ from the default described below; changing them is a
> content change, not a design-system change.

## Overview

**Creative North Star: a midnight screening room lit from the horizon.**

This is the public portfolio of filmmaker Trần Quốc Vinh under **Trần Quốc Vinh — Portfolio**. The canvas is pure black; real films, stills and the portrait carry the light. The single authored colour event is the **Midnight Aurora gradient**, a vertical night-sky wash that runs from black through deep blue, indigo and lavender to pale pink. It belongs only to the hero card and to quiet signature moments such as the loading skyline; everywhere else the page is black, obsidian and tinted navy with hairline borders.

The layout is rebuilt, not recoloured: a floating dark nav pill, a centred aurora hero, a separate showreel stage, bento profile cards, self-surfaced project cards, three tinted service cards, one flow-card process and a CTA-panel contact block.

### Key characteristics

- Black canvas `#000000`; obsidian cards `#0F0F10`; tinted cards `#030719` (navy) and `#001B33` (ocean); raised fields `#1C1D1F`.
- White is the primary action: solid white surface, black label, `9px` radius, no shadow.
- Electric blue `#0088FF` is the single functional accent — selected filters, focus rings, current nav dot, icons, check marks, step rings and range fills. Lavender `#B855E7` lives only inside the aurora gradient.
- Inter only, with the Vietnamese subset. Display type is compressed: hero `clamp(44px, 9.5vw, 120px)` at `-0.045em` / LH 0.94, section `48px` at `-2.4px` (`-0.05em`).
- The cream mascot is the one warm brand object. Header uses the mascot-only mark; footer and loading use the full sticker. No wordmark text beside it.
- All facts, copy, projects, services, process, contact channels and neutralised claims come from the CMS unchanged.

## Layout

- Shared container: `max-width: 1200px`, centred; gutters `20px` mobile, `32px` from `sm`.
- Section rhythm: `64px` mobile, `80px` from `sm`, `96px` on desktop where space allows. Cards use a consistent `16px` gap and `24px` radius; internal padding steps `20 → 28 → 32px`.
- Public order is identical at every breakpoint: **Hero (full-bleed aurora + TiltedGridHero) → Đối tác & thương hiệu (PartnerLogosBand — the original credential strip directly under the hero) → Hồ sơ (portrait + bio, tools strip, experience/skills/education & gear) → Dự án (filterable film archive) → Quote (full-bleed Aurora Band) → Dịch vụ → Quy trình → Liên hệ → Footer (`#000000`)**. The owner-confirmed original order is kept identically on desktop and mobile (no order swap between breakpoints). `/admin` shares the same **Midnight Aurora** dark system (`#000000` canvas, `#0f0f10` cards, `#1c1d1f` fields, `#0088ff` functional accent, white primary actions, Inter only, `1200px` axis).

### Hero + Showreel

- Full-bleed edge-to-edge aurora hero extending behind the fixed floating `glass-nav` pill with zero outer border or corner radius. Height is `94svh` with `min-h-[640px]` on phones (< `sm`), then `100svh`, `min-h-[680px]`, `max-h-[1000px]` from `sm` up. Top padding adds `env(safe-area-inset-top)` for notched devices.
- Inside the hero the content is centred in one `max-w-[920px]` column padded clear of the floating nav: a dark translucent role-credit pill (`HeroRoles`), the H1 with the person's name (`Portfolio` only as the empty-CMS fallback), one short positioning paragraph (`.type-lead`) and one white `.btn-primary` “Xem dự án” with a down arrow.
- The hero spans edge-to-edge with the original **TiltedGridHero** curved cylinder ribbon (`src/components/ui/tilted-grid-hero.tsx`, `CAMERA = 1.6`, `curve={80}`, `tileHeight={26}`, `gap={6}`, `speed={4}`, `fade={12}`) streaming up to 7 curated real stills (`curateHeroStills`) right-to-left, melting into `#000000` via a `h-32` bottom vignette. Vertical axis is a CSS variable `--tgh-axis`: `66%` on phones, `68%` from `sm` up (fallback prop `axis={68}`). Only the first two stills load immediately; the rest prefetch after a short idle delay. The ribbon pauses off-screen and when the tab is hidden, and freezes under `prefers-reduced-motion`.
- Directly below the hero is a separate obsidian showreel stage: header row with blue clapperboard tile, showreel label and caption, then a 16:9 media frame (`18px` radius) playing the real CMS showreel via Plyr or an embed. A horizontal strip of numbered real stills (up to 8) sits below. If the showreel is disabled or missing, the stage is not rendered.
- On mobile the H1 stays on one line at standard phones (44px; wraps gracefully on 320px), the CTA ends around 336px on 390×844 and the ribbon enters the same screen.

## Color

- **White** `#FFFFFF` is the action colour, not an accent spread: primary buttons (white fill, black text) and the loudest text.
- **Electric blue** `#0088FF` (hover `#2B9BFF`, bright tone `#4DA6FF` on black) is scarce: selected filter chips, active nav dot, focus rings, input focus, availability dots, the footer contact underline and Plyr controls. Section numbers, service bullets, skill checks and locator icons are muted neutral text role `#888B91`, not accent.
- **Aurora gradient** — `linear-gradient(180deg, #000000 0.85%, #112d72 33.4%, #4b52aa 49.68%, #a887dc 70.84%, #e6c4e7 95.8%, #fcdbef 107.19%)` — is reserved for the hero card and the optional quiet loading skyline. It never appears as text fill, on cards, or in the footer.
- **Surface ladder:** black page → obsidian card `#0F0F10` → tinted cards `#030719` and `#001B33` → raised field `#1C1D1F`. Nested media frames are pure black or `#030719`.
- **Text ramp:** exactly three roles — `#FFFFFF` primary, `#B8BABF` secondary, `#888B91` muted meta. Supporting copy uses the secondary token, never ad-hoc white alpha steps.
- **Hairlines:** `rgba(255,255,255,0.10)` default, `0.20` strong, `0.16` controls.
- **Semantic only:** success `#4ADE80`, warning `#FBBF24`, danger `#FF8A8A` (form errors, copy-failure messages).
- No glows, coloured shadows, gradient borders or neon outlines. The signature aurora ground is the only colour field.

## Typography

**Inter** is the only public typeface, loaded with the Vietnamese subset. Weights `400`, `500`, `600`; display steps use compressed negative tracking. No monospace in the public UI.

| Role | Token | Size | Weight / tracking | Use |
|---|---|---|---|---|
| Hero | `--type-hero` | `clamp(44px, 9.5vw, 120px)` | 600, `-0.045em`, LH 0.94 | Only the hero H1 (person's name). |
| Section | `--type-section` | `clamp(28px, 4.4vw, 48px)` | 600, `-0.05em`, LH 1.06 | H2 section titles, profile name. |
| Quote | `--type-quote` | `28px` | 500, `-0.035em`, LH 1.28 | Manifesto quote. |
| Title | `--type-title` | `28px` | 600, `-0.035em`, LH 1.15 | Modal titles, large values. |
| Subtitle | `--type-subtitle` | `20px` | 600, `-0.02em`, LH 1.3 | Card/item titles, step titles, video title. |
| Lead | `--type-lead` | `16px` | 400, `-0.01em`, LH 1.6 | Intro / aside lead. |
| Body | `--type-body` | `16px` | 400, LH 1.65 | Paragraphs, bio, descriptions. |
| Small | `--type-small` | `14px` | 400–600, LH 1.5 | Nav, buttons, card copy, lists. |
| Meta | `--type-meta` | `12px` | 400–600, LH 1.4 | Labels, counts, durations, roles, helper text. |

CSS owns these roles in `src/index.css` (`.type-hero`, `.type-section`, `.type-quote`, `.type-title`, `.type-subtitle`, `.type-lead`, `.type-body`, `.type-small`, `.type-meta`). The public scale is seven steps at desktop: `12 · 14 · 16 · 20 · 28 · 48 · 120px`; every H3 sits at 20px (`type-subtitle`) except the three 28px service cards. Components add weight and colour utilities only; they do not introduce one-off font sizes. Body copy stays within ~52–62 characters where constrained; paragraphs use `text-wrap: pretty`, headings `balance`. Numbers (counts, durations, dates) use `.tabular-nums`.

Sentence case everywhere except real titles. Roles are normalised for display (`Videographer · Film editor · Motion designer`) without mutating CMS data. No decorative uppercase tracked eyebrows.

## Components

### Buttons and pills

- **Primary `.btn-primary`:** white surface, black label, Inter 14px/600, `9px` radius, `44px` high, no shadow. Hover `#E6E6EA`, active `#D4D4D8`. The floating nav CTA uses the same `9px` radius at `40px` height (`--compact`); there is no pill-shaped primary button.
- **Secondary `.btn-secondary`:** `rgba(255,255,255,0.05)` fill, white/16 border, white 14px/500 label, `9px` radius, `44px` high. Used for “Xem thêm / Thu gọn”, modal secondary actions, video modal prev/next.
- **Filter chips `.chip-filter`:** dark translucent pill, white/10 border, `#B8BABF` label; selected state is flat electric-blue fill with near-black `#0A0A0B` label (`aria-pressed="true"`, contrast 5.62:1). Hover lightens fill/border; no shadows.
- **Inline text actions** (footer “Gửi brief dự án”, quiet modal links) stay plain text with blue underline/arrow where they act.
- **Focus:** global 2px `#4DA6FF` outline with 3px offset; fields use a blue border plus 3px `rgba(0,136,255,0.22)` ring. Touch targets stay ≥44px.

### Navigation

- Floating `glass-nav` pill (`w-fit` centered on desktop `lg+`, full width on mobile `< lg`), dark translucent fill (`rgba(15,15,16,0.72)`) and backdrop blur — hugging the circular mascot mark, five links (`Hồ sơ`, `Dự án`, `Dịch vụ`, `Quy trình`, `Liên hệ`) and the compact white pill CTA “Bắt đầu dự án”. Once scrolled or open, the pill darkens to `0.90` with a soft black drop shadow.
- Left: 44px cream mascot mark in a rounded square. Centre: five links (`Hồ sơ`, `Dự án`, `Dịch vụ`, `Quy trình`, `Liên hệ`); active link is white on a white/8 pill with a small electric-blue dot. Right: white pill CTA “Bắt đầu dự án”.
- Mobile: logo + 44px round menu toggle opening a dark obsidian sheet (`24px` radius, hairline border, large row targets), with availability line and a full-width primary CTA. Escape, outside tap and resizing to desktop close it and restore focus to the toggle.
- Scroll-spy tracks the new section order and only performs smooth scrolling when reduced motion is not requested.

### Hero

Covered above. H1 uses `text-white`; the second line’s slash and short mark sit at `text-white/55`–`/80`. The role pill uses `bg-black/35` with blur and hairline border. The status/location chips sit over the aurora's bright lower skyline using `bg-black/65` blur + white text.

### Dự án (Project archive — A24 Cinema Showcase)

- Wrapped in `.shell-open-bottom` (`max-w-[1200px]`, gutters `20px` mobile / `32px` from `sm`): H2 `.type-section` (`Một số` muted + `dự án` white), supporting line `.type-body`, and `.chip-filter` buttons with a flat electric-blue selected state (`aria-pressed="true"`). On phones the chips wrap inside a rounded obsidian rail: two rows from 360px up; at 320px the “Event Recap” label shortens to “Event” on screen (full name stays in the button’s aria-label) so all five chips remain visible on two rows. Desktop keeps one row at 40px high. All chips are ≥44px tall on touch screens.
- **Video ngang** renders as a **borderless 2-column cinema grid** (`aspect-video`, `rounded-[16px]`, `ring-1 ring-white/10 → ring-white/25`) — every film takes an equal frame, 2 rows of 2 up front, "Xem thêm" adds 2 more rows; roles badges pin to the card bottom so they align across the row.
- **Video dọc** separates cleanly with a top hairline into a **borderless 4-column poster grid** (`aspect-[9/16]`, `rounded-[16px]`).
- No centered play circle blocking subjects' faces: every film uses a quiet bottom-right `▶ duration` translucent pill that turns crisp white/black on hover/focus-visible. Captions sit cleanly below without boxed card chrome (`title`, single `category · year · client` line, `ProjectRoleBadges`).
- Hovering a direct-file project after 200ms plays a muted real preview in place; reduced motion disables it. No card scaling. “Xem thêm / Thu gọn” use `.btn-secondary`.

### Video modal

- Overlay `bg-black/80` with blur and `z-[70]`; width fits the viewport for 16:9 and 9:16 via `.video-modal-shell`.
- Header above the player: subtitle, `.type-subtitle` title, year/duration meta, role badges and a 44px round close button on a dark translucent circle. Player frame is hairline-bordered `16px` (landscape) or `20px` (vertical) on the media navy. Embed loading/timeout fallbacks use `.btn-secondary` “Mở liên kết gốc”.
- Below the player: a clamped brief and a row with position count, `.btn-secondary` prev/next, and a white `.btn-primary` “Gửi brief tương tự”. Footnote hint is white/55. Escape, outside click, arrow-key navigation, focus trap and focus restore are unchanged.

### Hồ sơ (Personal dossier — bento)

- H2 `.type-section` with a right-aligned supporting line. A 12-column bento grid, `16px` gaps, `24px` radius cards:
  - **Bio + portrait** (`lg:col-span-8`, ocean tint `#001B33`): 3:4 portrait frame (`18px` radius, photo at `42% 18%`) with initial fallback; role line in small white/60, name in `.type-section`, bio in `.type-body` white/75, location chip with blue pin, and a white primary CTA “Cùng dựng dự án tiếp theo”.
  - **Tóm tắt** (`lg:col-span-4`, obsidian): hairline-divided metric list with muted meta labels and white `.type-title` tabular values; availability row with blue dot.
  - **Kinh nghiệm** (`lg:col-span-7`, obsidian): vertical hairline timeline; first dot blue, others white/35; period meta, role and company in small text, scope in white/75.
  - **Kỹ năng** (`lg:col-span-5`, navy `#030719`): two groups of four skills with blue check icons.
  - **Học vấn & thiết bị** (`lg:col-span-7`, obsidian): two-column split of education entries and gear list with neutral dots.
  - **Phần mềm** (`lg:col-span-5`, navy): 3-column grid of real software icons in 44px rounded tiles with hairline rings and compact labels.
- Role line above the name is neutral sentence-case metadata, not a coloured kicker.

### Dịch vụ (Services)

- H2 `.type-section` with subtitle from the CMS. Three stacked feature cards on mobile, three columns from `md`, each in a different tint (`#001B33`, `#030719`, `#0F0F10`), `24px` radius, hairline border.
- Card anatomy: obsidian `#0F0F10` card, muted step number `#888B91`; `.type-title` service title; `.type-body` description; hairline-separated deliverables with muted `#888B91` dots; pinned footer with timeline, price and a full-width `.btn-secondary` “Nhận báo giá” that prefills the contact modal.
- CMS taglines remain unrendered to avoid repetition.

### Quy trình (Process)

- H2 `.type-section` and one supporting line above **one** large obsidian card.
- Inside: ordered four-step flow (vertical on mobile, 4 columns on `lg`). Each step has a 40px circular number marker with blue text, blue border/soft fill and a soft blue outer ring; hairline connectors run between steps horizontally on desktop and vertically on mobile. Step title `.type-subtitle`, description `.type-body` in secondary text.

### Quote & Đối tác (BrandMarquee)

- Split into two distinct bands on the `1200px` axis:
  - **PartnerLogosBand** (directly below Hero on every screen — owner-confirmed original order): borderless obsidian `24px` panel with the asymmetric heading/subtitle header above a hairline, then a slow continuous **Partner rail**. Each CMS logo is shown in its uploaded colour inside an obsidian plate with a hairline ring (`object-fit: contain`, no keying/inversion/cropping, opaque JPEG/WebP first-class). Plates loop seamlessly for large rosters. The rail automatically pauses when off-screen or when the tab is hidden, and `prefers-reduced-motion` switches to a static wrapped row of unique brands. The rail stays chrome-free with no visible pause button (restored to the owner's original design). Captions are optional (`showPartnerNames`, off by default); names still supply `alt` text.
  - **ManifestoAuroraBand** (between Projects and Services): full-bleed `.aurora-band` ending in a crisp cut to `#000000`, featuring the centred `.type-quote` manifesto (white emphasis on `đúng hẹn` / `đúng cảm xúc`) and author credit.

### Liên hệ (ContactMailboxSection)

- Top: one large CTA panel with a subtle obsidian→ocean gradient, `24px` radius: H2 `.type-section` (max ~15ch) built from the CMS footer title, supporting `.type-body`, white primary CTA “Gửi brief dự án”, availability line with blue dot.
- Below: four separate obsidian tiles when all channels exist (Email, Zalo, Telegram, Sao chép email), each `24px` radius, 44px blue-tinted round icon, arrow-up-right action label, muted label and `.type-subtitle` value with `overflow-wrap: anywhere`. Copy tile swaps to a check icon and shows polite live status; clipboard failure shows a danger alert.

### Footer

- Full-bleed dark ground with a subtle navy→obsidian vertical gradient, top hairline. Compact 12-column grid: brand block (`lg:col-span-5`) with the full cream mascot sticker (72–80px, rounded, hairline), positioning line in white/65, availability row with blue dot; “Khám phá” links (`lg:col-span-3`) at 14px white/65 → white hover; “Liên hệ” (`lg:col-span-4`) with mail, Zalo, Telegram, location and a blue-underlined “Gửi brief dự án” action.
- Bottom bar above nothing: copyright line in white/55 and the quiet “Quản trị” admin button with a settings icon (still navigates to `/admin`).

### Contact modal

- Dark obsidian panel (`#0F0F10`), `24px` radius, hairline border, deep black shadow, over a blurred black/75 scrim; header with `.type-title` “Gửi brief dự án” and a 44px round close button.
- Fields use `.field`: `#1C1D1F` fill, white/16 border, `9px` radius, 44px height, blue focus ring; `textarea.field` is 112px+ tall and `select.field` gets a custom chevron. Labels are 14px medium secondary text; errors use danger `#FF8A8A` with icon.
- Confirmation state: `.type-subtitle` “Chọn kênh để gửi brief”, `.type-body` explanation, dark `<pre>` brief preview, live copy status in success green, white `.btn-primary` copy action plus `.btn-secondary` Zalo/Telegram/Email handoffs, then quiet “Chỉnh sửa lại” / “Xóa nháp”.
- Form footer: quiet “Đóng” and draft-clearing controls (two-step confirm for clearing) with a white primary “Tạo brief để gửi”. Draft persistence (`dinco_brief_draft_v1`), prefill merging, focus trap, Escape close, focus restore and validation focus-to-first-error are unchanged.

### Loading screen

- Pure black full-viewport screen with a soft aurora horizon wash at the bottom, the full cream mascot sticker, the title line `Portfolio` in white and three obsidian pulsing 16:9 skeleton tiles.

## Motion

- One curve: `--ease-app: cubic-bezier(0.22, 1, 0.36, 1)`, reused by CSS transitions and Motion (`<MotionConfig reducedMotion="user">`). Feedback runs 150–220ms; state transitions (`layoutId` active pill in the desktop Navbar, `AnimatePresence` modal/drawer/category crossfades, the compact-only sticky CTA rise after the hero) run 180–280ms; primary/secondary buttons press subtly (`scale(0.985)` on `:active`); the hero entrance is a single 320ms fade-and-rise of 8px that keeps the LCP headline visible.
- No hover scaling on cards, no bouncy springs, no looping glows/pulses, no stagger theatre. The aurora hero ribbon and muted project hover previews are the only moving media; both stop under `prefers-reduced-motion`, and previews only run while hovered/focused.
- Reduced motion globally collapses animation/transition durations, disables hero rise, button press scale and smooth scrolling, and freezes decorative motion.

## Do's and Don'ts

### Do

- Keep the cream mascot as the only warm object and the only brand mark (mascot-only in header, full sticker in footer/loading).
- Keep the aurora gradient exclusive to the hero card (and, quietly, the loading horizon); keep everything else on the black/obsidian/tinted-navy ladder.
- Use electric blue for one functional meaning per element: selected state, focus, small icons, markers, the quote phrase. Use white for primary actions.
- Keep real footage, portrait, project covers, partner logos and all CMS facts untouched.
- Keep Inter with the compressed display tracking for hero/section/quote roles, and use the `.type-*` roles for all public copy.
- Preserve 44px targets, visible focus, focus traps, Escape dismissal, draft persistence and truthful disabled/error states.

### Don't

- Don't reintroduce Warm Studio tokens or patterns: cream paper, navy ink, tangerine `#FF7A2F`, Bricolage Grotesque, Be Vietnam Pro, hard-offset sticker buttons, radial washes or coloured shadows. *(The curved `TiltedGridHero` ribbon is explicitly restored per user request.)*
- Don't use lavender or purples outside the aurora gradient; don't turn the gradient into text fill, card backgrounds or glows.
- Don't add decorative uppercase tracked kickers, sparkle icons or emoji labels.
- Don't convert role credits, counts or metadata into coloured badges; they stay quiet icon/text or neutral pills.
- Don't add gradient washes or glass to ordinary cards; the floating nav pill, mobile sheet and modals are the only translucent surfaces.
- Keep `/admin` synchronized with the same `Midnight Aurora` dark tokens, Inter typography, `1200px` container, and restrained motion (no legacy Warm Paper surfaces or extra font fetches).
