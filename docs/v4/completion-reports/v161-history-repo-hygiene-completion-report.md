# Completion report · PR #93 · v1.6.1 · History predecessor labels, templates and release ledger

**Branch:** `fix/v161-history-repo-hygiene` on `9550c6e` · **Author:** jdsaire · **Pull request:** https://github.com/jdsaire/designops/pull/93 · **Issue:** https://github.com/jdsaire/designops/issues/92 · **Merge:** manual (pending review) · **Plan:** [`Plan-v161-HistoryRepoHygiene.md`](../plans/Plan-v161-HistoryRepoHygiene.md)

## What a reader now sees

- **Non-clickable archived predecessor labels on `/history/`:** In [`history/index.html`](../../../history/index.html), the `Single-page portfolio (v1)` timeline entry updates its subtitle to `Archived · two repositories` (`Archivado · dos repositorios` in [`history/i18n/history.es.json`](../../../history/i18n/history.es.json) and `Archived · two repositories` in [`history/i18n/history.en.json`](../../../history/i18n/history.en.json)), and replaces the outbound `jdsaire/jdigital` and `jdsaire/legacy-desops` anchors with bordered `<span class="jr-link jr-link--archived">` pills styled in [`assets/css/pages/about/evolution.css`](../../../assets/css/pages/about/evolution.css).
- **Agile template upgrades (`.github/`):** [`.github/ISSUE_TEMPLATE/user-story.md`](../../../.github/ISSUE_TEMPLATE/user-story.md) upgrades its acceptance criteria example to a fenced `gherkin` block with default label `new`, and [`.github/pull_request_template.md`](../../../.github/pull_request_template.md) adds `Issue: Closes #` and `Target SemVer` lines under `Brief and plan`.
- **Footer version and cache-bust parity (`v1.6.1`):** Bumped `.footer__version` and `?v=1.6.1` query strings on stylesheets and scripts across all ten canonical pages, and updated [`tools/regress.mjs`](../../../tools/regress.mjs) and [`tools/README.md`](../../../tools/README.md) to enforce `v1.6.1`.

## Gates

| Gate | Released by | Notes |
|---|---|---|
| G0 · Plan & Trigger Issue | Approved baseline plan + Issue `#92` | Published baseline release `v1.6.0` at `9550c6e`, synced `accessibility` label (`14` total labels), and opened Issue `#92`. |
| G1 · Final Regression & Open PR | Pending manual merge | Verified `40/40` headless Chromium matrix (`v1.6.1`), archived `/history/` toggle behavior in EN dark and ES light, all five `tools/*.py` validators, `SR-2` hash immutability, and exact authorship. |

## Commits

- `e62681f` fix(history): archive v1 repo labels and bump v1.6.1
- this release ledger and completion report commit

## Checks

- **Headless Chrome 40-cell matrix (`node tools/regress.mjs`):** `10` canonical pages × (`1440×900` ES dark / EN light + `390×844` ES dark / EN light) = `40/40` passed (`0` console errors, `0` warnings, `0` page errors, `0` CSP violations, `0` failed requests, `0` horizontal overflows, `.footer__version === "v1.6.1"`, `?v=1.6.1` asset parity verified).
- **Interactive `/history/` toggle check (EN dark & ES light):** Expanded `#lab-tl-4` (`Single-page portfolio (v1)`), verified subtitle equals `Archived · two repositories` (EN) / `Archivado · dos repositorios` (ES), `0` `<a>` elements inside `#lab-tl-4`, and `2` `.jr-link--archived` spans with `text-decoration-line: none` and `cursor: default` (`0` console errors).
- **Repository tools at the tip:** `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, and `tools/imagery.py` exit `failures: 0`; `tools/order.py --strict` exits `out of place: 0`.
- **Content policy & stubs ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)):** Inline `<script>` and `<style>` SHA-256 hashes and retired redirect stubs remain untouched.
- **Authorship:** Every commit on `fix/v161-history-repo-hygiene` carries author and committer `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`.

## Dictionaries & Read Time ([SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated))

Updated existing key `about_jr_single_meta` in `history/i18n/history.{en,es}.json` (`1,266` keys per language unchanged; zero new keys; zero brief body changes, so `SR-3` values remain accurate).

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`README.md`](../../../README.md) and [`CHANGELOG.md`](../../../CHANGELOG.md): Updated PR `#87` (`7 Dec 2026`), PR `#90` (`8 Dec 2026`), added PR `#91` (`8 Dec 2026`), and recorded PR `#93` (`v1.6.1`).
- [`tools/README.md`](../../../tools/README.md): Updated `regress.mjs` version check note to `v1.6.1`.
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v161-HistoryRepoHygiene.md`](../plans/Plan-v161-HistoryRepoHygiene.md), and this completion report.
