# Plan · Site Growth, Copy Truth, Analytics & Agile Backlog · v1.5.0

## Context

Following PR #54 (`v1.4.1`, merged `30 Nov 2026`), `jdsaire.com` expands into site-growth instrumentation, technical SEO hygiene, copy accuracy, and structured issue tracking ahead of upcoming content outreach. Work runs on branch `deploy/site-growth-pr1` from `main` (`992ef27`), authored solely by `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`, under manual review and merge (`PR #55`).

## Decisions Locked at Plan Review

- **Release version (`v1.5.0`):** Minor bump across all ten canonical pages, [`README.md`](../../../README.md), and [`CHANGELOG.md`](../../../CHANGELOG.md).
- **Pull request structure:** One multi-gate PR (`#55`), opened as a Draft after the issue template commit so PR `#55` claims `#55` cleanly before creating the 18 user-story issues (`#56` through `#73`).
- **Agile backlog workflow:** Port the user-story template (`.github/ISSUE_TEMPLATE/user-story.md`) and four workflow labels (`new`, `backlog`, `icebox`, `technical debt`) matching the repository governance conventions, keeping six sprint items (`#56` through `#61`) linked with `Closes #N` in PR `#55` and seeding twelve deferred backlog/icebox stories (`#62` through `#73`) outside this PR's code scope.
- **Documentation structure:** Store plans and completion reports from `v1.5.0` onward in [`docs/v4/plans/`](README.md) and [`docs/v4/completion-reports/`](../completion-reports/README.md), leaving historical folders untouched per [SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change).

## Gated Commits on `deploy/site-growth-pr1`

### Gate G2 · Agile Bootstrap, Copy Accuracy & Cookieless Analytics Local Preview
1. `docs(backlog): add user-story issue template` (`be60318`): Add `.github/ISSUE_TEMPLATE/user-story.md` and `.github/README.md`. Push to `origin`, open Draft PR `#55`, add the four custom labels, and seed Issues `#56` through `#73`.
2. `fix(copy): update portfolio card headings and brief labels` (`ac8f87e`, fixes `#56`): Update `work_card1_heading` and `work_card2_heading` across global EN/ES dictionaries and ten fallback markup locations, plus Home `aria-label` attributes (`Access the Trust & Verify brief`), using formal Spanish *usted* register and leaving `disclosure1_body` intact.
3. `feat(privacy): disclose cookieless analytics and allow beacon in CSP` (`f63b308`, fixes `#57`): Update `privacy_updated` (`December 2026` / `diciembre de 2026`), `privacy_s2_x`, `privacy_s8_x` (disclosing cookieless Cloudflare Web Analytics while keeping the privacy-choices button label intact for `assets/js/core/legal.js`), and `choices_body` across global EN/ES dictionaries and all ten canonical HTML pages. Admit `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com` in `connect-src` in the CSP meta tag of all ten canonical pages without changing inline `<script>` or `<style>` bytes ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)).

### Gate G3 · Technical SEO, `v1.5.0` Release & Full Regression
4. `feat(seo): add XML sitemap and robots.txt` (`c19d579`, fixes `#58`): Add static root [`sitemap.xml`](../../../sitemap.xml) listing the ten canonical trailing-slash URLs (excluding retired redirect stubs) and root [`robots.txt`](../../../robots.txt) declaring the sitemap URL.
5. `feat(seo): add JSON-LD structured data on home and briefs` (`6784de1`, fixes `#59`): Add `@graph` (`Person` with exact `jobTitle: "AI Product & Experience Engineer"` plus `WebSite`) on Main and `BreadcrumbList` (`Home` -> `Work` -> brief title) on all four briefs.
6. `fix(seo): align static html lang and add og:locale on briefs` (`4127758`, fixes `#60`): Set `<html lang="en" data-lang="EN">` on the six non-brief canonical pages to match their served static English markup (preserving runtime `es` updates by `assets/js/core/i18n.js`) and add `<meta property="og:locale" content="en_US">` to all four briefs.
7. `feat(seo): add root favicon.ico from square brand monogram` (`be6ee4c`, fixes `#61`): Render multi-size (`16x16`, `32x32`) root [`favicon.ico`](../../../favicon.ico) from [`assets/img/jdigital-logo-mini2.svg`](../../../assets/img/jdigital-logo-mini2.svg) on `#000000`, keeping SVG `<link rel="icon">` tags unchanged.
8. `chore(release): v1.5.0 and archive plan and completion report`: Recalibrate Brief 04 Desktop EN read time (`7` -> `8` minutes per [SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated)), bump `.nav__version` to `v1.5.0` across all ten canonical pages, update [`README.md`](../../../README.md) (folder map, `#54` merge date `30 Nov 2026`, `#55` row), [`CHANGELOG.md`](../../../CHANGELOG.md), [`docs/v4/README.md`](../README.md), and archive this plan and the completion report.

## Verification

- All five scripts in `tools/` (`parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) exit `failures: 0`.
- Full 40-cell headless Chrome matrix (`10` canonical pages across `1440x900` ES dark, `1440x900` EN light, `390x844` ES dark, `390x844` EN light) reports `0` console errors (including `0` `/favicon.ico` 404s), `0` console warnings, `0` page errors, `0` CSP violations, `0` horizontal overflows, and accurate runtime `html[lang]` switching.
- Validated XML sitemap (`10` canonical URLs), `robots.txt`, valid JSON-LD on five pages, multi-size `favicon.ico` (`16x16` and `32x32`), `16/16` matched [SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated) brief read-time cells, exact commit author identity on every commit, and `0` forbidden terms across diffs, commits, PR, and issues.
