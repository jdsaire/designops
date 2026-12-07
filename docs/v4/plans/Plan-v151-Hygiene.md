# Plan · Brand Monogram Hygiene & Pull-Request Regression CI · v1.5.1

## Context

Following PR #55 (`v1.5.0`, merged `6 Dec 2026` at `78e29ee`), legacy `JDigital` SVG icons in `logos/` and `jdigital-logo-mini2.svg` (`JDi`), unused `switch.css` links, inert `data-nav-state="new"` attributes, and two minor accessibility attributes remained open under Issues `#73` and `#74`. Work runs on branch `deploy/v151-hygiene` from `78e29ee`, authored solely by `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`, under manual review and merge (`PR #75`).

## Decisions Locked at Plan Review

- **Release version (`v1.5.1`):** Patch bump across all ten canonical pages, [`README.md`](../../../README.md), and [`CHANGELOG.md`](../../../CHANGELOG.md).
- **Ground-matched square JD monograms (`#74`):** Paired `64×64` pure-vector SVGs ([`jd-monogram-dark.svg`](../../../assets/img/jd-monogram-dark.svg) and [`jd-monogram-light.svg`](../../../assets/img/jd-monogram-light.svg)) replace `logos/` and `jdigital-logo-mini2.svg`:
  - Adaptive `<link rel="icon">` matches `prefers-color-scheme` (`dark` → dark SVG, `light` → light SVG).
  - Contact and Feedback `#successModal` match the rendered modal surface (`Site dark mode` white modal → light SVG; `Site light mode` `#0A0A0A` modal → dark SVG).
  - Root [`favicon.ico`](../../../favicon.ico) regenerates at `16×16` and `32×32` from the dark SVG.
- **Technical hygiene scope & issue tracking (`#73`):** Execute all four non-copy `#73` clean-ups (`switch.css` removal, footer `data-nav-state="new"` removal, Résumé overlay `aria-current="page"` fix, and Main Card 4 `aria-label` fix) and promote `#73`'s Main Capabilities copy item into a full EN/ES Capabilities optimization issue (`#76`), closing `#73` and `#74` via PR `#75`. Leave the four retired `noindex` redirect stubs untouched.
- **Automated pull-request regression CI:** Ship [`tools/regress.mjs`](../../../tools/regress.mjs) and [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) so every pull request runs all five `tools/*.py` checks plus the 40-cell headless Chromium matrix with 7-day ephemeral artifacts.

## Commits on `deploy/v151-hygiene`

1. `feat(brand): add paired dark and light JD monogram SVGs` (`40b1ef2`): Add [`assets/img/jd-monogram-dark.svg`](../../../assets/img/jd-monogram-dark.svg) and [`assets/img/jd-monogram-light.svg`](../../../assets/img/jd-monogram-light.svg).
2. `feat(brand): wire adaptive JD favicons, modal logos, and root favicon.ico` (`8be986e`, fixes `#74`): Update `<link rel="icon">` across all ten canonical pages, wire paired ground-matched `#successModal` logos in [`contact/index.html`](../../../contact/index.html), [`feedback/index.html`](../../../feedback/index.html), [`contact.css`](../../../assets/css/pages/contact/contact.css), and [`contact.js`](../../../assets/js/pages/contact/contact.js), regenerate [`favicon.ico`](../../../favicon.ico) (`16×16` + `32×32`), and remove `logos/` and `assets/img/jdigital-logo-mini2.svg`.
3. `refactor(hygiene): remove unused switch.css and fix stale nav and card attributes` (`4a09c43`, fixes `#73`): Delete `assets/css/shared/switch.css` and remove its `<link>` from nine canonical pages, remove inert `data-nav-state="new"` on all ten footers, fix [`resume/index.html`](../../../resume/index.html) mobile overlay `aria-current="page"`, and update [`index.html`](../../../index.html) Card 4 `aria-label`.
4. `ci(regress): add zero-gate PR regression matrix workflow and script` (`8e05fb5`): Add [`tools/regress.mjs`](../../../tools/regress.mjs) and [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml), and document them in [`tools/README.md`](../../../tools/README.md) and [`.github/README.md`](../../../.github/README.md).
5. `chore(release): v1.5.1 and archive plan and completion report`: Bump `.nav__version` to `v1.5.1` across all ten canonical pages, update [`README.md`](../../../README.md), [`CHANGELOG.md`](../../../CHANGELOG.md), [`assets/img/README.md`](../../../assets/img/README.md), [`assets/css/shared/README.md`](../../../assets/css/shared/README.md), [`IA-CONVENTION.md`](../../v3/IA-CONVENTION.md), historical links in [`Plan-v150-SiteGrowth.md`](Plan-v150-SiteGrowth.md) and [`v150-site-growth-completion-report.md`](../completion-reports/v150-site-growth-completion-report.md), and archive this plan and completion report.

## Verification

- All five `tools/*.py` scripts (`parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) exit `failures: 0` / `out of place: 0`.
- `node tools/regress.mjs` passes all `40/40` cells (`0` console errors, `0` warnings, `0` page errors, `0` CSP violations, `0` HTTP `>=400` responses, `0` horizontal overflows), `/favicon.ico` returns `200` (`16×16` + `32×32` verified), adaptive icons pass in dark and light color schemes, and `#successModal` passes ground-matched theme switching on `/contact/` and `/feedback/`.
- Inline `<script>` and `<style>` SHA-256 hashes remain byte-identical across all ten canonical pages ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)), and the four retired redirect stubs remain untouched.
