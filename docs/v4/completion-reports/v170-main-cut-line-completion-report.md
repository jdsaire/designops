# Completion report · v1.7.0 · Main cut-line architecture, global 3-dropdown chrome & imagery batch 2

**Branch:** `feat/v170-main-cutline` (from `main` @ `77b9f64`) · **Author:** jdsaire · **Pull request:** pending PR · **Merge:** manual (pending review) · **Plan:** [`Plan-v170-MainCutLine.md`](../plans/Plan-v170-MainCutLine.md)

## What a reader now sees

- **Bilingual Hero & Type Craft (`index.html`, `hero.css`, `fonts.css`, `tokens.css`, `hero.js`):** Full-viewport Hero stage displaying `FROM BRAND TO CODE. / FOR DECISIVE LEADERS.` and Spanish `DE LA MARCA AL CÓDIGO. / PARA LÍDERES QUE DECIDEN.` (`1,315` total EN/ES keys across `14` dictionary pairs, `88` Main keys, `110` global keys), with two-line stacked horizontal `DE / LA` beside `MARCA`, cap-height-bounded vertical `M1` connectors (`FROM`, `TO`, `FOR`, `AL`, `PARA`, `QUE`), first-person value proposition pill clamped to `<=65ch`, self-hosted Google Sans (`w600` organism headings, `w500` card titles & capsule/footer CTAs, `w700` `Contact` navbar pill), Arial / Liberation Sans `U+0026` (`&`) fallback glyphs in Archivo, tightened `0.96` mobile width-fit slack, and Hero text confirmed as LCP element at `1440x900` and `390x844`.
- **Global 3-Dropdown Chrome & 3-Column Footer (`nav.css`, `dropdown.css`, `cta.css`, `footer.css`, `navchrome.js`):** Every canonical page shares three 1-word bilingual dropdowns (`Work · Services · Profile` / `Casos · Servicios · Perfil`), bold Google Sans `Contact` / `Contacto` navbar CTA pill, `Start a conversation` / `Iniciar conversación` footer CTA, and a 3-column footer sitemap (`Work`, `Profile` [`Résumé`, `History`, `Design System`], `Forms`) alongside a `14`-prism mobile drawer with query-aware active state tracking and accessible `44x44` mobile touch targets.
- **Main Organisms & Imagery Batch 2 (`home-layout.css`, `work.js`, `defer-images.js`, `assets/img/`):**
  - `#work`: Staggered 6-card `4:5` masonry showcase (`4` published briefs linking to `work/<slug>/` + `2` active lab builds with status pills and contextual notes) in expanded-scale Google Sans, switching to a 6-dot horizontal swipe carousel on mobile, paired with `44x44` ambient card pause/play toggles.
  - `#services` (`#capabilities` anchor preserved): 3-card triad (`Forward Deployed Engineer`, `AI Educator`, `AI Web Architect`) linking to pre-scoped `contact/?service={fde,educator,web-architect}` flows, switching to a 3-dot swipe carousel below `768px`.
  - Desktop `#about` vs Mobile `#bridge-positioning` & Universal `#backing` (`#evolution` anchor preserved): Symmetric 3-card secondary strip (`Résumé`, `History`, `Design System`) on `>=768px`, preserved full-bleed monochrome portrait bridge on `<=767px`, and separated `Academic & Industry Backing` logo lanes with mobile `Explore history` capsule CTA.
  - `assets/img/imagery-manifest.json` (`1.1.0`, `main-batch-2`): Replaced `6` legacy capability rasters with `18` manifest-governed `480w`/`800w` WebP assets across Work `01..06` and Services `01..03`, plus `sec-history-800.webp` and `sec-designsystem-800.webp` thumbnails.
- **Overflow, Preload & Version Sync:** Fixed `100vw` horizontal overflow in `hero.css`, `work.css`, and `page-hero.css`; set `defer-images.js` preload `rootMargin` to `350px`; and synced `?v=1.7.0` cache-bust queries and `.footer__version` `v1.7.0` across all ten canonical pages with byte-identical `SR-2` inline script hashes.

## Checks

- **Repository static gates:** `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, `tools/imagery.py` (`18` listed files), and `tools/order.py --strict` exit clean (`0` failures / `0` out of place).
- **Headless Chrome 40-cell matrix (`tools/regress.mjs`):** All `40/40` cells across all ten canonical pages, plus desktop 3-dropdown hover/SR-7 checks, mobile 14-prism accordion checks, Google Sans `w600`/`w500` heading split and bold `Contact` navbar pill checks, 3-column footer sitemap assertions, Main responsive layout checks, `v1.7.0` asset cache-bust checks, and modal/favicon/OG checks pass with zero console or CSP errors.
- **Authorship:** Verified clean single-author git identity (`Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`) across all 7 atomic commits via `tools/authorship.py`.

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`DICTIONARIES.md`](../../../DICTIONARIES.md), [`tools/README.md`](../../../tools/README.md), [`README.md`](../../../README.md), and [`CHANGELOG.md`](../../../CHANGELOG.md).
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v170-MainCutLine.md`](../plans/Plan-v170-MainCutLine.md), and this completion report.
