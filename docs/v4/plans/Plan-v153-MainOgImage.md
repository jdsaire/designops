# Plan · WhatsApp-Optimized AI Lab Main `og:image` & Social Meta · v1.5.3

## Context

Following PR `#85` (`v1.5.2`, merged `7 Dec 2026` at `64f7dfe`) and workflow update `0ba0636`, the live site adopted the purple-gradient AI Lab tile favicon and single-line `JD·SAIRE AI LAB` navbar lockup, while all ten `assets/img/og/og-*.png` social cards remained on the retired `v1.3.0` `PRODUCT LAB` visual style. On Main (`https://jdsaire.com/`), [`og-01-main.png`](../../../assets/img/og/og-01-main.png) weighed `312,721 B` (`~305.4 KB`, exceeding WhatsApp's ~300 KB link-preview ceiling), clipped display words inside a rounded browser frame (`CODE IS CONQUER`, `GOOD DESIGN PREVA`), broke on WhatsApp 1:1 center-crops, and lacked `og:site_name`, `og:image:type`, `og:image:alt`, `twitter:card`, and cache-busting query parameters.

Issue `#86` tracks redesigning all ten `og:image` cards in two phases. This release executes **Phase 1 (`v1.5.3`)** for Main on branch `feat/v153-main-og-image` from `0ba0636`, authored solely by `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`, under manual review and merge, leaving Phase 2 (`og-02`…`og-10`) open on `#86`.

## Decisions Locked at Plan & Prototype Review

- **Tracking & Rollout Scope (`#86`):** Track all ten `og:image` redesigns in one issue (Phase 1: Main as `v1.5.3`; Phase 2: remaining nine canonical pages), cross-referencing `#84` (`v1.5.2` brand emblem) and `#63` (EN/ES metadata).
- **Selected Main Prototype — Prototype D (Full-Bleed Electric Purple Disruptor):** Evaluated four `1200×630` `< 180 KB` prototypes (A–D) against WhatsApp Dark, WhatsApp Light, WhatsApp 1:1 Compact Center-Crop, and LinkedIn Feed previews. Approved **Prototype D**: full-bleed diagonal electric-purple gradient (`#C64DFF → #A100FF → #540099`) derived from [`ai-lab-favicon.svg`](../../../assets/img/ai-lab-favicon.svg) with sharp geometric facet planes, white Erlenmeyer beaker cutout with `#A100FF` four-point diamond and three rising kinetic white sparks, Brand + Promise typography (`JD·SAIRE AI LAB`, `FROM BRAND TO CODE.` with `#000000` italic highlight slab), and a `#000000` anchor strip (`AI Product & Experience Engineer` · `jdsaire.com`). Final lossless PNG: `1200×630`, `124,066 B` (`121.2 KB`, `-60%` vs. `v1.3.0`).
- **Social Meta & Cache-Busting (`index.html`):** Upgrade `og:image` to `https://jdsaire.com/assets/img/og/og-01-main.png?v=2` (`1200×630`, `image/png`), add `og:site_name` (`JD·SAIRE AI Lab`), `og:image:type`, `og:image:alt`, and `twitter:card` (`summary_large_image`) with matching `twitter:title`, `twitter:description`, `twitter:image`, and `twitter:image:alt`. Inline `<script>` and `<style>` blocks remain untouched (`SR-2`).
- **Automated Regression Guard (`tools/regress.mjs`):** Add automated checks verifying Main's Open Graph & Twitter card meta tags, HTTP `200`, valid PNG signature, exact `1200×630` dimensions, and byte size `<= 184,320 B` (`180 KB` WhatsApp-safe budget), plus `.footer__version === "v1.5.3"`.
- **Release Colophon & Docs (`v1.5.3`):** Bump `.footer__version` from `v1.5.2` to `v1.5.3` across all ten canonical pages and sync [`README.md`](../../../README.md), [`CHANGELOG.md`](../../../CHANGELOG.md), [`assets/img/README.md`](../../../assets/img/README.md), [`tools/README.md`](../../../tools/README.md), and `docs/v4/` indexes.

## Commits on `feat/v153-main-og-image`

1. `feat(og): ship WhatsApp-optimized AI Lab og:image and social meta on Main` (`12761e7`): Replace `assets/img/og/og-01-main.png` with the approved `1200×630` (`124,066 B`) Prototype D render and update Open Graph + Twitter card tags in [`index.html`](../../../index.html).
2. `test(ci): verify Main og:image WhatsApp budget and Twitter card tags` (`b9c7234`): Extend [`tools/regress.mjs`](../../../tools/regress.mjs) with Main OG/Twitter meta parity, PNG dimension/size assertions (`<= 180 KB`), and `v1.5.3` footer colophon check.
3. `chore(release): v1.5.3 and archive plan and completion report`: Bump `.footer__version` across all ten canonical pages, update `SR-4` documentation, and archive this plan and completion report.

## Verification

- All five `tools/*.py` validators (`parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) exit `failures: 0` / `out of place: 0`.
- `assets/img/og/og-01-main.png` verified `1200×630` 8-bit RGB PNG, `124,066 B` (`121.2 KB`, well below WhatsApp's `300 KB` ceiling and `180 KB` budget), SHA-256 `50bfd1a1d2ecc96bbe430c681b1c7924b8040e2a4f6977b23fe50ca77cb305da`.
- `node tools/regress.mjs` passes `40/40` cells (`0` console errors, `0` warnings, `0` page errors, `0` CSP violations, `0` horizontal overflows, Main OG/Twitter meta + PNG check green, `.footer__version === v1.5.3`).
- Inline `<script>` and `<style>` SHA-256 hashes remain byte-identical across all ten canonical pages ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)).
