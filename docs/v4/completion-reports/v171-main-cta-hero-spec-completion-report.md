# Completion report · v1.7.1 · Main internal CTA overhaul (`#103`), single-family Archivo & Hero stage polish

**Branch:** `feat/v171-main-cta-hero-spec` (from `main` @ `a799965`) · **Author:** jdsaire · **Pull request:** [#104](https://github.com/jdsaire/designops/pull/104) · **Merge:** 13 Dec 2026 (`#104`) · **Plan:** [`Plan-v171-MainCtaHeroSpec.md`](../plans/Plan-v171-MainCtaHeroSpec.md)

## What a reader now sees

- **Single-Family `Archivo` Unification (`fonts.css`, `tokens.css`, `home-layout.css`, all `10` HTML pages):** Retired `Google Sans` (`54 KB` preload tags across all ten canonical pages and `assets/fonts/google-sans/`), unified all section headlines and card titles on `Archivo` `w600` with tightened optical tracking (`-0.030em` `H2`, `-0.026em` `H3`), and preserved `U+0026` (`&`) Arial / Liberation Sans fallback metrics.
- **Compact `CTA-D` Hierarchy & Footer External-Link Separation (`cta.css`, `nav.css`, `footer.css`, all `10` HTML pages):**
  - Replaced glaring solid white `9999px` navbar and footer pills with `CTA-D` (`9999px` capsule + `0.78rem` kinetic micro-chevron, tightened padding, `Archivo` `w700` focal Nav `36px` / Footer `42px` on `#14101D` obsidian Dark / `#F5EEFF` Light surfaces lifting to `#A100FF` on hover/focus; `Archivo` `w600` Card/Section CTAs `38px` desktop / `44px` mobile over smoked dark glass and `--surface-raised`).
  - Decoupled `.footer__links` (`jd@jdsaire.com`, `LinkedIn`, `GitHub`) from `.cta` across all ten canonical pages as a quiet secondary external-channel row (`0.88rem` `Archivo` `w500` muted ink, `#A100FF` glyphs, centered hairline rule) beneath `.footer__cta`.
- **Main Hero `HERO-3` Subline & Refined Stage (`hero.css`):** Kept `.hero__stage` CTA-free above the fold, scaled `.hero__sub-hl` smartly on desktop (`clamp(1.125rem, 1.85vw, 1.70rem)`, `max-width: min(54rem, 58ch)`) inside a `3px solid #A100FF` architectural left rail (`w500` Medium over a `rgba(var(--ground), 0.50)` legibility pocket) with compact mobile proportions preserved (`<=767px`), added a center-left radial stage vignette to `.hero__scrim`, calibrated beam peak opacity, and quieted Light-theme `.hero__pause-btn` resting borders.
- **Design System Specimen Sync (`design-system/`, `DICTIONARIES.md`):** Updated `05 · Atomic design` with six live Dark/Light interactive `CTA-D` role specimens (`Navbar Focal`, `Photo Card Overlay`, `Flat Surface Card`, `Closing Footer CTA`, `Passive Status Badge`, `External Channel Row`), pinned `Default` / `Hover` / `Focus` states, and hierarchy spec rules (`103` Design System keys, `1,337` total EN/ES keys across `14` pairs), alongside synced `02 · Typography` and `04 · Icons` rules.
- **Ledger Sync & `v1.7.1` Cache-Bust Parity:** Synced `#102` (`13 Dec 2026`) across `CHANGELOG.md`, `v170-main-cut-line-completion-report.md`, and `README.md` Section 7; bumped `?v=1.7.1` and `.footer__version` `v1.7.1` across all ten canonical pages with byte-identical `SR-2` inline script hashes.

## Checks

- **Repository static gates:** `tools/authorship.py`, `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, `tools/order.py --strict`, and `tools/imagery.py` exit clean (`0` failures / `0` orphans / `0` out of place).
- **Headless Chrome 40-cell matrix (`tools/regress.mjs`):** All `40/40` cells pass across all ten canonical pages with zero console or CSP errors, verifying `v1.7.1` asset cache-busting, single-family `Archivo` fonts, `CTA-D` weights and quieted `.footer__link` hierarchy, `HERO-3` `3px` rail and desktop subline scaling, `#ds-cta-roles` specimens, and `>=44x44` mobile touch targets.

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`CHANGELOG.md`](../../../CHANGELOG.md), [`README.md`](../../../README.md), [`assets/README.md`](../../../assets/README.md), [`DICTIONARIES.md`](../../../DICTIONARIES.md), and [`tools/README.md`](../../../tools/README.md).
- [`v170-main-cut-line-completion-report.md`](v170-main-cut-line-completion-report.md), [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v171-MainCtaHeroSpec.md`](../plans/Plan-v171-MainCtaHeroSpec.md), and this completion report.
