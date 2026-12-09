# Plan — v1.6.0 · Prism Iconography Family, `/history/` Migration & Design System Brand Section

- **Status:** Shipped on branch `feat/v160-prism-iconography-history-ds`
- **Tracking:** [#88](https://github.com/jdsaire/designops/issues/88) (delivery), [#89](https://github.com/jdsaire/designops/issues/89) (Design System v2 strategic roadmap)

## Approved Scope

1. **Faceted Electric-Purple Prism Iconography Family**
   - Shared inline `<svg class="nav__defs">` housing gradients `#jds-pl` (`#DF7FFF -> #A100FF -> #6F00BF`) and `#jds-pr` (`#8B00E8 -> #42007A`) across all 10 canonical HTML pages (positioned visually hidden without `display: none` so gradient `url(#...)` references paint cleanly in Chromium and zero duplicate DOM IDs exist).
   - **Desktop `>768` Briefs dropdown (4 items, `SR-7`):** AccreditaPass badge, Trust & Verify shield, TUUA Transfer paperless boarding/aircraft, and Portfolio code window. Resting state removes `opacity: 0.55` inside a **seamless `1px` hairline grid** (`0` outer padding, `0px` corners, `1px` `--border-hairline` cell dividers, compact cell padding). Hover/focus lifts the cell cleanly to `--surface-raised` with a `2px` top `--color-brand-purple` rule, fills `.nav__card-tag` as a crisp `--color-brand-purple` / `--color-on-brand` badge chip, turns the title solid ink, and runs keyframed motion.
   - **Mobile `<768` overlay drawer (9 items):** Reuses the 4 Briefs prism marks plus 5 top-level section icons: Briefs 2×2 prism grid, Résumé folded prism sheet, History **H1** split-prism rewind clock (`r=18.5` dial, CCW arc, diamond hub, sweeping minute hand), Design System **D1** classic painter's palette (thumb-notch silhouette, 4 white wells, highlight rim), and Contact faceted prism envelope. Inactive drawer rows stay static; `.nav__overlay--open .is-current` loops gently while open; tap/focus triggers momentary motion.
   - `prefers-reduced-motion: reduce` freezes all keyframes, transforms, and sheens.

2. **UI Controls & Kinetic Chevrons (`T1` Theme & `C1` CTA)**
   - **T1 Theme Glyphs:** Monochrome `currentColor` geometric crescent + 4-pt star (Dark) and octagonal sun + square-cap rays (Light) with `-10deg` / `22.5deg` hover tilt/spin (`stroke-linecap: square; stroke-linejoin: miter`).
   - **C1 Kinetic Slide-Through Chevrons:** Dual-chevron `.chev__a` / `.chev__b` slide-through with diagonal prism sheen (`120deg` linear gradient) unified across header `.nav__contact-icon`, shared `.cta__icon`, footer `.footer__cta-icon`, carousel `.dl__cta-i`, capabilities `.services__cta-icon`, `#contact .submit-icon`, `.legal-dialog .cta__icon`, and brief inline overrides (`html .ctaset .cta__icon` in `assets/css/shared/legal.css` without altering brief inline `<style>` SHA-256 CSP hashes).

3. **Canonical History Route Migration (`/about/` -> `/history/`)**
   - Move user-facing content from `about/` to `history/` (`history/index.html`, `history/i18n/history.{en,es}.json`, `history/img/*`), keep internal `assets/{css,js}/pages/about/` module paths stable (`assets/js/pages/about/main.js` pointed at `history/i18n/history`), update all navigation/overlay/footer/feedback references across all 10 canonical pages, and update [`sitemap.xml`](../../../sitemap.xml).
   - Install a static redirect stub at [`about/index.html`](../../../about/index.html) (`HTTP 200`, `<meta http-equiv="refresh" content="0; url=../history/">`, `rel="canonical"` to `https://jdsaire.com/history/`, `noindex, follow`, using the exact CSP script hash pattern from `report/index.html`).

4. **Design System Expansion (`/design-system/`, `SR-6`)**
   - Insert **`01 · Brand & Logo`** at the top of `#idxList` and the main flow (re-indexing `01 · Brand & logo` through `06 · Accessibility`), featuring navbar lockup hover specimen, open-state 56 px modal emblem ambient spark preview, adaptive Dark/Light browser-tab favicon mockups, and 6 Brand Attributes rows.
   - Standardize all 6 section `.ds-hero` display headings (`SR-6`) onto single full-width purple-highlighted words in both EN and ES (`Identity.` / `Identidad.`, `Legibility.` / `Legibilidad.`, `Contrast.` / `Contraste.`, `Memorability.` / `Memorabilidad.`, `Scalability.` / `Escalabilidad.`, `Universality.` / `Universalidad.`), and restructure `02 · Typography` into **`Typeface` (`Archivo (Sans Serif)`) -> `Weights` -> `Scale`**.
   - Upgrade **`04 · Icons`** (40 px faceted prism specimen tiles with hover triggers, both T1 Dark/Light theme glyphs forced visible in both themes, C1 CTA tile, and updated square/miter/gradient Drawing Specs) and **`05 · Molecules`** (`TUUA Transfer` resting vs active `--surface-raised` / purple chip hover lock).
   - Add bilingual EN/ES strings (`83` keys per language, `1,266` total site dictionary keys) ordered with `tools/order.py --write design-system`.
   - Record permanent standing rules [`SR-6`](../STANDING-RULES.md#sr-6--design-system-section-headings-are-a-single-highlighted-word) and [`SR-7`](../STANDING-RULES.md#sr-7--desktop-768-navbar-dropdown-overlays-use-seamless-1px-hairline-grids-and-chip-hover-states).

5. **Release Versioning, Regression CI & Roadmap**
   - Bump `.footer__version` across all 10 pages to `v1.6.0`.
   - Extend [`tools/regress.mjs`](../../../tools/regress.mjs) for `/history/`, `v1.6.0`, `/about/` redirect stub HTTP/CSP checks, desktop Briefs hover/animation/color assertions, mobile drawer closed vs open active-row animation gating, Design System `#ds-brand` and dual theme glyph checks, plus dark/light verification screenshots.
   - Track Design System v2 strategy (brand narrative, copy architecture, `POSITIONING v2.13`, Growth Hacking / Digital Marketing, and `P6-C08` GEO component planning) in Issue [#89](https://github.com/jdsaire/designops/issues/89).
