# Completion report · PR #75 · v1.5.1 · Paired JD monograms, favicon refresh, markup hygiene and PR CI

**Branch:** `deploy/v151-hygiene` on `78e29ee` · **Author:** jdsaire · **Pull request:** https://github.com/jdsaire/designops/pull/75 · **Merge:** manual (pending review) · **Plan:** [`Plan-v151-Hygiene.md`](../plans/Plan-v151-Hygiene.md)

## What a reader now sees

- **Unified JD· monogram identity (`#74`):** Paired `64×64` sharp-corner square vector monograms ([`jd-monogram-dark.svg`](../../../assets/img/jd-monogram-dark.svg) and [`jd-monogram-light.svg`](../../../assets/img/jd-monogram-light.svg)) replace the legacy `JDigital` (`logos/`) and `JDi` (`assets/img/jdigital-logo-mini2.svg`) files across all ten canonical pages, browser tabs (`prefers-color-scheme: dark/light`), Contact and Feedback `#successModal` confirmations (ground-matched to dark and light modal cards), and the regenerated multi-size (`16×16` and `32×32`) root [`favicon.ico`](../../../favicon.ico).
- **Clean stylesheets & navigation attributes (`#73`):** Unused `assets/css/shared/switch.css` is deleted and unlinked from nine pages, inert `data-nav-state="new"` attributes are removed from all ten footers, [`resume/index.html`](../../../resume/index.html) moves `aria-current="page"` in its mobile overlay to `../resume/`, and [`index.html`](../../../index.html) Work Card 4 aligns its `aria-label` to `"Access the Portfolio Evolution brief"`. Issue `#73`'s narrow Capabilities label swap was promoted into a full EN/ES Capabilities optimization issue (`#76`) so all three capability pillars evolve together.
- **Automated pull-request regression CI:** [`tools/regress.mjs`](../../../tools/regress.mjs) and [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) execute all five Python checks and the 40-cell headless Chromium matrix automatically on every pull request targeting `main`, uploading ephemeral artifacts with 7-day retention.
- **The release badge** beside the wordmark reads `v1.5.1` across all ten canonical pages.

## Gates

| Gate | Released by | Notes |
|---|---|---|
| G0 · Preflight, SVG Preview & Master Plan | `APPROVED PLAN` | Verified `78e29ee` baseline, SR-2 inline hashes, ground-matched SVG monogram preview, and zero-gate PR CI design |
| G1 · Final Regression & Open PR `#75` | Pending review | Landed commits 1–5, verified 40/40 headless Chromium cells and all five `tools/*.py` checks, opened PR `#75` (`Closes #73`, `Closes #74`), and verified CI check |

## Commits

- `40b1ef2` feat(brand): add paired dark and light JD monogram SVGs
- `8be986e` feat(brand): wire adaptive JD favicons, modal logos, and root favicon.ico
- `4a09c43` refactor(hygiene): remove unused switch.css and fix stale nav and card attributes
- `8e05fb5` ci(regress): add zero-gate PR regression matrix workflow and script
- this release and archive commit

## Checks

- **Headless Chrome 40-cell matrix (`node tools/regress.mjs`):** `10` canonical pages × (`1440×900` ES dark / EN light + `390×844` ES dark / EN light) = `40/40` passed (`0` console errors, `0` warnings, `0` page errors, `0` CSP violations, `0` failed network requests, `0` horizontal overflows, `v1.5.1` badge rendered, runtime `html[lang]` verified).
- **Favicons & modal polarity:** `/favicon.ico` returns `200` with `16×16` and `32×32` frames verified via Pillow; `prefers-color-scheme: dark/light` icon links load `jd-monogram-{dark,light}.svg` cleanly; `#successModal` on `/contact/` and `/feedback/` renders `jd-monogram-light.svg` on the white dark-mode modal and flips live to `jd-monogram-dark.svg` on the `#0A0A0A` light-mode modal.
- **Repository tools at the tip:** `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, and `tools/imagery.py` exit `failures: 0`; `tools/order.py --strict` exits `out of place: 0`.
- **Content policy & stubs ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)):** Every inline `<script>` and `<style>` SHA-256 hash across all ten canonical pages remains byte-identical to `78e29ee`, and all four retired `noindex` redirect stubs remain untouched.
- **Authorship:** Every commit on `deploy/v151-hygiene` carries author and committer `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`.

## Dictionaries & Read Time ([SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated))

No dictionary files or brief body copy changed in `v1.5.1` (`1,236` keys per language unchanged; `SR-3` brief read-time cells from `v1.5.0` remain accurate).

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`README.md`](../../../README.md) and [`CHANGELOG.md`](../../../CHANGELOG.md): Removed retired `logos/` row, updated `tools/` description, dated PR `#55` (`6 Dec 2026`), and added PR `#75` (`v1.5.1`) entry.
- [`assets/img/README.md`](../../../assets/img/README.md), [`assets/css/shared/README.md`](../../../assets/css/shared/README.md), [`tools/README.md`](../../../tools/README.md), [`.github/README.md`](../../../.github/README.md), and [`docs/v3/IA-CONVENTION.md`](../../v3/IA-CONVENTION.md): Updated for `jd-monogram-{dark,light}.svg`, deleted `logos/`, `jdigital-logo-mini2.svg`, and `switch.css`, and added `tools/regress.mjs` + `.github/workflows/ci.yml`.
- [`Plan-v150-SiteGrowth.md`](../plans/Plan-v150-SiteGrowth.md) and [`v150-site-growth-completion-report.md`](v150-site-growth-completion-report.md): Converted links to the deleted `jdigital-logo-mini2.svg` path into inline code so `tools/links.py` reports `0` broken links.
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v151-Hygiene.md`](../plans/Plan-v151-Hygiene.md), and this completion report.
- Checked, none needed: [`DICTIONARIES.md`](../../../DICTIONARIES.md) (no keys added, removed, or renamed).
