# Plan — `v1.12.0` Hero System Standardization (`#122`)

- **Branch:** `feat/v1120-hero-standardization` (from `origin/main` @ `3a0a459`, `v1.11.4`)
- **Issue:** `Closes #122`
- **Direction:** Lab Editorial Soberbio (Prototype A) — four token-governed archetypes + `/resume/` Profile Split variant
- **Governing Spec:** [`../organisms/hero-system.spec.md`](../organisms/hero-system.spec.md)

## Scope
1. Add shared hero tokens, universal `jds-slab-wipe` left-to-right entrance (`0.5s` once, `prefers-reduced-motion` safe), `.pagehero--compact`, and `.hero-rail-sub` in [`assets/css/shared/page-hero.css`](../../../assets/css/shared/page-hero.css).
2. Preserve **Main Hero** (`/` & `/en/`) as the sole owner of `>768px` animated purple noun underlines, `2` slabs, and the looping diagonal `::after` sheen.
3. Migrate **History** (`/history/`): move static `sec-history-800.webp` (`>=768px` only) into `#lab`, tune vertical rhythm, remove `#portalVideo` / `#portalPause` from `#pre-lab`, and cap each hero at `1` slab.
4. Migrate **Services** (`FDE` & `AI Educator` only; PR `#109` untouched): replace `slogan.js` auto-width drift with unified `--hero-svc-h1` `clamp()`, add `>=768px` static `srv-01/02-800.webp` scrim backgrounds, compact `<768px` CTA/KPI padding, and lock `EN / ES` with non-breaking spaces.
5. Migrate **Briefs `01–04`**: enforce canonical block order (`Eyebrow → H1 → Deck → Sim Notice → .kw → Role/Scope → CTAs → 10s → Proofstrip`), uppercase H1 + `1` `#A100FF` italic slab with wipe inside unified `clamp()`, compact spacing, and `>=768px`-only `480w` static WebP atmospheric backgrounds.
6. Migrate **Design System** hero ONLY (`.pagehero--compact`, `.hero-rail-sub`, `sec-designsystem-800.webp` `>=768px`), leaving `#89` body/GEO work for Wave 3.
7. Migrate **Résumé** (`/resume/`) to a 2-col Profile Split with sharp `0px` B&W `bridge-positioning/portrait-{600,900,1200}`, `1` slab, `3px` rail lede, CV CTAs, and portrait stacked above copy on `<768px`.
8. Keep `/contact/` and `/feedback/` HTML, forms, copy, and `.pagehero--contact` rules untouched for zero-collision handoff to Track 1B (`#132`).
