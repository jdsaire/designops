# Hero System Specification (`hero-system.spec.md`)

| | |
|---|---|
| **Status** | Active · introduced in `v1.12.0` (`#122`) |
| **Governing sources** | `HERO-3` (`#104`), `SR-5` (imagery budgets), `SR-8` (`nav[data-idx]`), `CTA-D` (`#104`), `POSITIONING-v3_0` |
| **Shared stylesheet** | [`../../../assets/css/shared/page-hero.css`](../../../assets/css/shared/page-hero.css) (`Poster Stage`, `Conversion Split`, `Compact Utility`, `Profile Split`) · [`../../../assets/css/shared/brief-chassis.css`](../../../assets/css/shared/brief-chassis.css) (`Editorial Brief`) |
| **Design direction** | **Lab Editorial Soberbio** — calm executive hierarchy, sharp `0px` geometry, one `#A100FF` italic slab per H1 (except Main), `3px` left rail on ledes, `>=768px` subtle static WebP atmospheric layer |

---

## 1. Archetype Matrix (4 Token-Governed Archetypes + Profile Variant)

| Archetype | Routes | `>768px` Desktop Target | `<768px` Mobile Target | Slab Count & Motion | Underline | `>=768px` Static Bg (`~22–32%` scrim) |
|---|---|---|---|---|---|---|
| **1 · Poster Stage** | `/` & `/en/` (Main), `/history/` (`#lab`) | `100svh` Main · `~86svh` History `#lab` (2-line H1) | `100svh` Main · `~78svh` History `#lab` (4-line H1 stack: `LAB` / `ABIERTO.` / `BUILDS` / `EN VIVO.`) | **Main:** 2 slabs + `hero-fill` wipe + looping `::after` sheen · **History:** 1 slab + `jds-slab-wipe` only | **Main `>768px` ONLY** | Main: grid/aura/beams · History `#lab`: `sec-history-800.webp` |
| **2 · Conversion Split** | `/services/forward-deployed-engineer/`, `/services/ai-educator/` *(PR `#109` parked)* | `~700–760px`, unified `clamp(2.15rem, 4.9vw, 4.65rem)` H1, equalized `42px` CTA-D pair, `0px` color `4:3` portrait card (`>=1024px` status pill), static `ÍNDICE / INDEX` eyebrow above full-width `nav[data-idx]` (no `.idx__cta`) | Compact CTA row (`>=44px`), `68×68px` color portrait row (no status pill), tight KPI rows, static `ÍNDICE / INDEX` eyebrow above full-width `<select>` index | 1 slab + `jds-slab-wipe` only | None | `srv-01-fde-800.webp` · `srv-02-educator-800.webp` |
| **2B · Profile Split** | `/resume/` | 2-col copy + sharp `0px` color `4:3` portrait frame (`min(560px, 44%)`, `portrait-{600,900,1200}`), unified `shared/cta.css` CTAs | Portrait stacked **above** copy (`aspect 4/3`, zero text overlap) | 1 slab + `jds-slab-wipe` only | None | Portrait right column (original color) |
| **3 · Editorial Brief** | `/work/{accreditapass,trust-verify-brief,airport,portfolio-evolution}/` | `auto` (~760–860px), uppercase H1 `clamp(1.85rem, 4.15vw, 3.6rem)` | `auto`, clean single-column flow, `0px` overflow | 1 slab + `jds-slab-wipe` only | None | `work-01..04-480.webp` (CSS `@media (min-width: 768px)` only; keeps Brief transfer lean) |
| **4 · Reference / Compact Utility** | `/design-system/` (Poster-scale Reference), `/contact/`, `/feedback/` (Compact Utility heroes; forms tracked in `#132`) | **DS:** `clamp(24rem, 62svh, 38rem)`, `slogan.js` H1 (`~6.5rem`), visible `ÍNDICE / INDEX` eyebrow above `nav[data-idx]` · **Contact/Feedback:** `~112–136px` top pad, H1 `clamp(2.15rem, 5vw, 4.5rem)` | **DS:** `clamp(18rem, 48svh, 26rem)`, 2-line H1 stack (`clamp(2.4rem, 11vw, 3.6rem)`) · **Contact/Feedback:** compact `~240–300px`, H1 capped at `~2.6rem` | 1 slab + `jds-slab-wipe` only | None | `sec-designsystem-800.webp` (`/design-system/` `>=768px`) · radial aura on `<768px`, `/contact/`, `/feedback/` |

---

## 2. Non-Negotiable Visual & Motion Rules

1. **Main-only underline exception (`>768px`):** Only Main Hero (`/` & `/en/`) preserves `.hero__w--noun::before` and `::after` purple animated underlines on desktop (`>768px`). Zero other heroes display a purple underline beneath a word.
2. **Main-only sheen sweep:** Only Main Hero keeps the infinite looping diagonal `::after` sheen across its slabs.
3. **Universal left-to-right slab wipe:** Every non-Main hero's single `#A100FF` italic slab inherits `jds-slab-wipe` (`transform-origin: left; scaleX(0) → scaleX(1)`, `0.5s cubic-bezier(0, 0, 0.2, 1)`, once on entry). Under `prefers-reduced-motion: reduce`, slabs render immediately at `scaleX(1)`.
4. **Sharp `3px` left rail lede (no `r:8px` pills):** All deployed heroes render their lede with `border-left: 3px solid var(--color-brand-purple)` and `border-radius: 0` (`.hero-rail-sub`, `.hero__deck`, `.srv-hero__sub`, `.arc-hero__rail`). The legacy `r:8px` highlight pill is retired across every hero surface.
5. **Desktop-only static WebP atmosphere:** Hero background thumbnails are declared exclusively inside `@media (min-width: 768px)` via CSS `background-image` so mobile browsers (`<768px`) never fetch them (`0` extra mobile bytes, zero LCP drag). Directional Dark/Light scrims keep effective image presence at `~22–32%` while guaranteeing WCAG 2.2 AA (`>=4.5:1`) text contrast.
6. **Bilingual ES/EN wrap resilience:**
   - sibling tracks in `Services` never use `slogan.js` auto-width fit (eliminating `76px` vs `98.5px` desktop and `30.4px` vs `39.8px` mobile drift); they share `--hero-svc-h1`.
   - `EN / ES` metadata tokens wrap in `.u-nowrap` so neither `"ES"` nor `"/ ES"` orphans onto a second line.
   - `Briefs 01–04` avoid rigid `min-height: 100svh` so longer Spanish headlines never clip below the viewport.
7. **Canonical `Briefs 01–04` internal block sequence:**
   `Eyebrow` → `H1 (UPPERCASE + 1 <em> slab)` → `Deck (3px rail)` → `Sim Notice (01 & 02 only)` → `Quiet .kw Chips` → `Role/Duration/Scope Metadata` → `CTAs + 10s jump` → `Proofstrip (4 KPIs)`.
8. **History `#lab` vs `#pre-lab`:** `sec-history-800.webp` lives behind `#lab` (Hero 1, static, `>=768px` only). `#pre-lab` (Era 02) uses a clean dark-editorial surface without `<video>` or duplicate pause controls.
9. **Equalized `CTA-D` pair sizing (`>=768px`):** `.capsule-cta--focal` and `.capsule-cta` share `min-height: 42px`, `padding: 0 0.94rem 0 1.06rem`, and `font-size: 0.90rem` on `>=768px` (`44px` on `<768px`). Primary hierarchy relies strictly on purple tint, border, and `--fw-bold` vs `--fw-semibold`, never uneven height.

---

## 3. Baseline Audit Reference — Briefs `01–04` (`v1.11.4` @ `3a0a459`)

Measured before `v1.12.0` standardization across `32` cells (`4` briefs × `ES/EN` × `Dark/Light` × `1440×900 / 390×844`): **32/32 passed** WCAG AA (`>=4.5:1`), `0px` horizontal overflow, and `>=44px` mobile tap targets.

| Brief | `v1.11.4` Desk `H` | `v1.11.4` Mob `H` | `v1.11.4` H1 Desk / Mob | Pre-`v1.12.0` Order Finding |
|---|---:|---:|---|---|
| `01 · AccreditaPass` | `979px` | `1128 / 1119px` | `69.12px` / `31.5px` | `proofstrip` last; tall (`1.09× vh`) |
| `02 · Trust & Verify` | `785px` | `949 / 915px` | `61.92px` / `30.75px` | `proofstrip` above chips; `-7.2px` H1 drift |
| `03 · TUUA Transfer` | `832px` | `911 / 911px` | `69.12px` / `31.5px` | `proofstrip` above CTAs |
| `04 · Portfolio Evolution` | `860 / 829px` | `935 / 911px` | `69.12px` / `31.5px` | `proofstrip` between CTAs and `10s` |

---

## 4. Handoff for Track 1B (`#132` — `/contact/` & `/feedback/`)

Once `v1.12.0` merges, Track 1B migrates `/contact/` and `/feedback/` with minimal diff:
1. Swap `.pagehero--contact` → `.pagehero--compact`.
2. Swap `<span class="bridge__heading">` → `<span class="hero-rail-sub">`.
3. Wrap one anchor word/phrase per H1 in `<em class="ah__hook">` (removing double-word slabs on Feedback so `FEEDBACK.` stays clamped on mobile).
4. Retire `.pagehero--contact` padding rules in `assets/css/pages/contact/contact.css` and `.ah-sub .bridge__heading` in `assets/css/shared/display.css` once no route references them.
