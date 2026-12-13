# Plan · Main Cut-Line Architecture, Global 3-Dropdown Chrome & Imagery Batch 2 · v1.7.0

## Context

Following `v1.6.2` (PR `#96`, merged `11 Dec 2026`), the repository holds ten canonical pages, six public standalone portfolio repositories, and automated integrity gates (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`, and the 40-cell headless Chromium matrix in `tools/regress.mjs`).

Version `v1.7.0` delivers the architectural Main landing page cut line across desktop (`>=1024px`), tablet (`768px-1023px`), and mobile (`<=767px`), while syncing global navigation, capsule CTA styling, typography refinements, and asset cache-bust parameters (`?v=1.7.0`, `.footer__version === "v1.7.0"`) across all ten canonical pages.

## Decisions

- **Bilingual Main Copy & Dictionary (`1,315` keys EN/ES):** Expand [`i18n/main.en.json`](../../../i18n/main.en.json) and [`i18n/main.es.json`](../../../i18n/main.es.json) to `88` keys per language and sync [`assets/i18n/en.json`](../../../assets/i18n/en.json) / [`assets/i18n/es.json`](../../../assets/i18n/es.json) to `110` global keys per language (`1,315` total across `14` dictionary pairs after consolidating `Design System` into `Profile` and removing `footer_col_lab`). Non-shadowing `home_work_c*` keys preserve Briefs `work_card*` keys without conflict, and formal Spanish `usted` register is maintained throughout.
- **Self-Hosted Google Sans (`fonts.css`, `tokens.css`) & Hero Craft (`hero.css`):** Self-host SIL OFL 1.1 variable Google Sans WOFF2 files under `assets/fonts/google-sans/` via `--font-heading`, assigning `w600` to Main non-Hero organism headings, `w500` to card titles and capsule/footer CTAs (`Start a conversation`), and `w700` to the Sentence-case `Contact` navbar pill. Preserve Archivo on Hero (`FROM BRAND TO CODE. / FOR DECISIVE LEADERS.` and Spanish `DE / LA` stacked horizontal pair + vertical `M1` connectors `AL` / `PARA` / `QUE` sized within noun cap-height) and map upright and italic `U+0026` (`&`) ranges to Arial / Liberation Sans so ampersands render in humanist sans without breaking single-node `[data-i18n]` hydration. Hero remains text-only at `100svh` (`lcp_rule`).
- **Global 3-Dropdown Chrome (`Work`, `Services`, `Profile`) & 3-Column Footer:** Upgrade desktop header and mobile drawer across all ten pages to unified 1-word category labels (`Work · Services · Profile` / `Casos · Servicios · Perfil`) with `Credentials` / `Credenciales` on the Résumé sub-item, query-aware `markCurrent()` + single-open mobile accordion state in `assets/js/core/navchrome.js`, and a balanced 3-column footer sitemap (`Work`, `Profile` [`Résumé`, `History`, `Design System`], `Forms`).
- **Main Organisms (`#work`, `#services`, `#about`, `#bridge-positioning`, `#backing`):**
  - Replace `#work` with a staggered 6-card `4:5` masonry showcase (`4` published case study briefs with `.capsule-cta--media` links and `2` in-progress lab builds with `.cta-status` badges), collapsing into a 6-dot snap swipe carousel below `768px`.
  - Replace legacy Capabilities with `#services` (`3` cards routing to `contact/?service={fde,educator,web-architect}` via `.capsule-cta--media`, collapsing to a 3-dot swipe carousel below `768px`), retaining `#capabilities` as a backward-compatible anchor alias.
  - Render a symmetric 3-card `#about` showcase strip (`Résumé`, `History`, `Design System`) on `>=768px` and preserve `#bridge-positioning` full-bleed portrait bridge strictly on `<=767px`, followed by `#backing` (retaining `#evolution` anchor alias) with dual institutional logo lanes and mobile `Explore history` capsule CTA.
- **Imagery & Manifest (`assets/img/imagery-manifest.json` `1.1.0` · `main-batch-2`):** Generate `480w` and `800w` WebP pairs for Work `01..06` and Services `01..03` (`18` manifest-listed files, `60 KB` / `120 KB` budgets), plus `800x600` desktop secondary thumbnails for History and Design System under `assets/img/secondary/`.
- **Mobile & Layout Reliability:** Eliminate `15px` horizontal overflow (`100vw -> 100%` in `hero.css`, `work.css`, `page-hero.css`), tighten phone Hero fit slack (`0.96`), enforce `>=44x44` touch targets on all visible mobile Main/Footer interactive controls, clamp prose notes to `<=65ch`, and tune `defer-images.js` preload `rootMargin` to `350px`.
- **SR-2 CSP Hash Safety:** Preserve every inline `<script>` and `<style>` SHA-256 digest intact across all ten HTML files.

## Verification

- `python3 tools/parity.py`, `python3 tools/links.py`, `python3 tools/orphans.py`, `python3 tools/order.py --strict`, `python3 tools/imagery.py`, and `python3 tools/authorship.py` pass with zero failures.
- `node tools/regress.mjs` passes all `40/40` headless Chromium matrix checks plus `v1.7.0` asset cache-bust, 3-dropdown hover/SR-7, 14-prism mobile accordion, Main layout split, and mobile touch-target assertions.
