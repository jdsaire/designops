# designops

**Juan Diego Saire — AI Product & Experience Engineer.** Lima, Peru.

I build reliable websites and apps, translating business challenges into tested products using AI.

This repository is the source of my portfolio site, in English and Spanish. The site is the front of **AI Lab**, an independent product lab: [the lab, on History](https://jdsaire.com/history/#lab).

**How I build.** I direct the AI on what to build and how, then I read the codebase it produced and change the exact lines that need changing. I don't write every line by hand, and I don't claim to build without touching code.

**Live:** https://jdsaire.com/ · [LinkedIn](https://linkedin.com/in/jdsaire/)

## The four briefs

Each brief is one case study, in English and Spanish. The line beside it is the brief's own opening.

| Brief | Open it | Its opening |
|---|---|---|
| Brief 01 · AccreditaPass · sports | [`work/accreditapass/`](work/accreditapass/README.md) | The World Cup like never before — My app guides press teams in their journey across the tournament. |
| Brief 02 · Trust & Verify · banking | [`work/trust-verify-brief/`](work/trust-verify-brief/README.md) | Fighting fraudulent payments — My app verifies that a Yape payment on a customer's screen is real. |
| Brief 03 · TUUA Transfer · airport | [`work/airport/`](work/airport/README.md) | Paying what was never paid — I designed the web prototype of new fee charged by Lima Airport. |
| Brief 04 · Portfolio · software | [`work/portfolio-evolution/`](work/portfolio-evolution/README.md) | This web. My web. — How I built and deployed this site with AI, end to end. |

Main ([`index.html`](index.html)), [History](history/README.md), the [Résumé](resume/README.md) and [Contact](contact/README.md) complete the site, with a page for sending feedback about it ([`feedback/`](feedback/README.md)) and the [Design System](design-system/README.md) behind it, in the navigation bar. Every page switches between English and Spanish, and between a dark and a light theme, and ends on the same footer: the closing call and contacts, a sitemap, and the legal row with the privacy policy and your privacy choices.

## Where everything lives

| Path | What it is |
|---|---|
| [`index.html`](index.html), [`i18n/`](i18n/) | Main and its own dictionaries. Main stays at the root, where every path on the site is resolved from |
| [`history/`](history/README.md), [`resume/`](resume/README.md), [`contact/`](contact/README.md), [`feedback/`](feedback/README.md), [`design-system/`](design-system/README.md) | One folder per page: the page and its own dictionaries. `about/` and `report/` are retired addresses that forward to `history/` and `feedback/` |
| [`.well-known/`](.well-known/README.md) | Files other software looks for at a fixed address: `security.txt` |
| [`.github/`](.github/INDEX.md) | Pull-request and user-story issue templates, and repository workflows |
| [`robots.txt`](robots.txt), [`sitemap.xml`](sitemap.xml), [`favicon.ico`](favicon.ico) | Crawler rules, the XML map of the ten canonical pages, and the root fallback icon |
| [`work/`](work/README.md) | The four briefs, one folder each, plus the retired addresses that still answer |
| [`assets/`](assets/README.md) | Everything shared: styles, scripts, the site-wide dictionaries, images, fonts, the CVs |
| [`DICTIONARIES.md`](DICTIONARIES.md) | Every English/Spanish dictionary pair, with its key counts |
| [`tools/`](tools/README.md) | Checks anyone can run on a fresh clone: dictionary parity, links, unused keys, key order, raster images against their manifest, and the headless Chromium regression runner |
| [`docs/`](docs/README.md) | The project's records, not the site: every run's plan and report, the specs, the standing rules, how a change ships |
| [`CHANGELOG.md`](CHANGELOG.md) | Every merged pull request, oldest first |
| [`LICENSE`](LICENSE) | All rights reserved: the terms for copying or reusing anything here, in the [License](#license) section below |

## Latest changes

| PR | Version | Merged | What a reader sees | Plan · Report |
|---|---|---|---|---|
| [#93](https://github.com/jdsaire/designops/pull/93) | v1.6.1 | pending merge | Non-clickable archived labels for retired v1 predecessor repositories on `/history/`, fenced Gherkin issue template and PR release metadata fields, release ledger sync (`#87`, `#90`, `#91`), and `v1.6.1` footer and cache-bust parity | [plan](docs/v4/plans/Plan-v161-HistoryRepoHygiene.md) · [report](docs/v4/completion-reports/v161-history-repo-hygiene-completion-report.md) |
| [#91](https://github.com/jdsaire/designops/pull/91) | v1.6.0 | 8 Dec 2026 | Appended `?v=1.6.0` cache-bust query strings to local CSS and JS assets across all ten canonical pages and enforced cache-bust parity in `tools/regress.mjs` | — |
| [#90](https://github.com/jdsaire/designops/pull/90) | v1.6.0 | 8 Dec 2026 | Unified faceted electric-purple prism iconography across `>768` Briefs dropdown (4 items in an `SR-7` seamless `1px` hairline grid with `--surface-raised` + `#A100FF` tag chip hover) and `<768` mobile drawer (9 items including History Rewind Clock `H1` and Design System Painter's Palette `D1` with active-only loop gating); sharp `T1` theme glyphs; `C1` kinetic slide-through chevrons across all CTAs; canonical `/about/` -> `/history/` migration with static redirect stub and `sitemap.xml` update; `/design-system/` `01 · Brand & Logo`, `SR-6` single-word headings, `Typeface -> Weights -> Scale` reorder, plus updated `04 · Icons` and `05 · Molecules` | [plan](docs/v4/plans/Plan-v160-PrismIconography.md) · [report](docs/v4/completion-reports/v160-prism-iconography-completion-report.md) |
| [#87](https://github.com/jdsaire/designops/pull/87) | v1.5.3 | 7 Dec 2026 | WhatsApp-optimized electric-purple AI Lab `og:image` (`1200×630`, `121.2 KB`, `?v=2` cache-busted) on Main with full Open Graph and `summary_large_image` Twitter card metadata, automated `< 180 KB` regression checks, and `v1.5.3` footer colophon | [plan](docs/v4/plans/Plan-v153-MainOgImage.md) · [report](docs/v4/completion-reports/v153-main-og-image-completion-report.md) |
| [#85](https://github.com/jdsaire/designops/pull/85) | v1.5.2 | 7 Dec 2026 | Purple-gradient AI Lab tile favicon across browser tabs and regenerated root favicon; single-line hover-animated prism beaker navbar lockup (`JD·SAIRE AI LAB`) across all 10 pages with release version moved to the footer legal strip; animated prism beaker in Contact and Feedback success modals; bilingual English and Spanish Main tab title and meta description | [plan](docs/v4/plans/Plan-v152-BrandEmblem.md) · [report](docs/v4/completion-reports/v152-brand-emblem-completion-report.md) |
| [#75](https://github.com/jdsaire/designops/pull/75) | v1.5.1 | 6 Dec 2026 | Paired dark and light square JD monogram marks across adaptive browser-tab favicons, Contact and Feedback success modals, and the regenerated root favicon; retired unused JDigital, JDi, and switch stylesheet assets; fixed stale navigation and card accessibility attributes; added automated pull-request regression CI | [plan](docs/v4/plans/Plan-v151-Hygiene.md) · [report](docs/v4/completion-reports/v151-hygiene-completion-report.md) |
| [#55](https://github.com/jdsaire/designops/pull/55) | v1.5.0 | 6 Dec 2026 | Updated work-card titles and labels, cookieless Cloudflare Web Analytics disclosed in the privacy policy and allowed in the content policy, an XML sitemap and robots.txt, structured data on Main and the four briefs, aligned language metadata, a root favicon, and a user-story issue template | [plan](docs/v4/plans/Plan-v150-SiteGrowth.md) · [report](docs/v4/completion-reports/v150-site-growth-completion-report.md) |
| [#54](https://github.com/jdsaire/designops/pull/54) | v1.4.1 | 30 Nov 2026 | The Résumé carries the CV v11 pair: the Microsoft Full-Stack Developer certificate now leads Professional Certifications, in English and Spanish | [plan](docs/v4/cc-plans/Plan-v141-ResumeV11.md) · [report](docs/v4/cc-completion-reports/v141-resume-v11-completion-report.md) |
| [#53](https://github.com/jdsaire/designops/pull/53) | v1.4.0 | 16 Nov 2026 | The navigation reads Briefs · Résumé · History · Design System on every page, with no Lab menu; the portrait section on Main links to the Résumé; the Feedback page lists every page and opens on FEEDBACK | [plan](docs/v4/cc-plans/Plan-v140-NavNoLab.md) · [report](docs/v4/cc-completion-reports/v140-nav-no-lab-completion-report.md) |
| [#52](https://github.com/jdsaire/designops/pull/52) | v1.2.0 | 16 Nov 2026 | A Design System page in the Lab menu: typography, color, icons, atomic design and accessibility, shown with the site's own parts in both themes and languages; Brief 03's stakeholder network becomes a shared component | [plan](docs/v4/cc-plans/Plan-v120-DesignSystem.md) · [report](docs/v4/cc-completion-reports/v120-design-system-completion-report.md) |
| [#51](https://github.com/jdsaire/designops/pull/51) | v1.3.1 | 15 Nov 2026 | A link to any page shared on LinkedIn shows that page's own card | [plan](docs/v4/cc-plans/Plan-v131-OgImage.md) · [report](docs/v4/cc-completion-reports/v131-og-image-completion-report.md) |
| [#50](https://github.com/jdsaire/designops/pull/50) | v1.3.0 | 15 Nov 2026 | The Résumé shows the CV on the page, in English or Spanish: in the browser's own viewer on computers, and as a sheet fitted to the screen with a Download button on phones and tablets; the Markdown copies are gone | [plan](docs/v4/cc-plans/Plan-v130-ResumeViewer.md) · [report](docs/v4/cc-completion-reports/v130-resume-viewer-completion-report.md) |
| [#49](https://github.com/jdsaire/designops/pull/49) | v1.1.3 | 9 Nov 2026 | This repository carries an all-rights-reserved license, and the offer ends on AI without "advanced", in English and Spanish | [plan](docs/v4/cc-plans/Plan-v113-LicenseD5.md) · [report](docs/v4/cc-completion-reports/v113-license-d5-completion-report.md) |
| [#48](https://github.com/jdsaire/designops/pull/48) | v1.1.2 | 4 Nov 2026 | The offer reads reliable websites and apps, in English and Spanish | [plan](docs/v4/cc-plans/Plan-v112-Reliable.md) · [report](docs/v4/cc-completion-reports/v112-reliable-completion-report.md) |
| [#47](https://github.com/jdsaire/designops/pull/47) | v1.1.1 | 4 Nov 2026 | Pages arrive lighter and steady: smaller fonts and images, the reader's language before the first paint, nothing moving as a page loads | [plan](docs/v4/cc-plans/Plan-PR47-Performance.md) · [report](docs/v4/cc-completion-reports/pr47-performance-completion-report.md) |
| [#46](https://github.com/jdsaire/designops/pull/46) | v1.1.0 | 3 Nov 2026 | One navigation bar and footer for a growing site: Briefs and Lab menus, a Résumé page and a Feedback page, single theme and language controls, studio images on Main, a lighter first screen on phones | [plan](docs/v4/cc-plans/Plan-PR46-IA.md) · [report](docs/v4/cc-completion-reports/pr46-ia-completion-report.md) |
| [#45](https://github.com/jdsaire/designops/pull/45) | v1.0.0 | 29 Oct 2026 | A legal row on every page (terms, license, privacy policy, privacy choices) in one dark overlay; a page to report an issue; consent on both forms; the site's links, canonicals and a content policy on jdsaire.com | [plan](docs/v4/cc-plans/Plan-PR45-GoLive.md) · [report](docs/v4/cc-completion-reports/pr45-go-live-completion-report.md) |
| [#44](https://github.com/jdsaire/designops/pull/44) | — | 27 Oct 2026 | This repository opens on who built it, with this changelog; Brief 02 moves to `work/trust-verify-brief/` and gains three act ledes | [plan](docs/v4/cc-plans/Plan-PR44-RepoHygiene.md) · [report](docs/v4/cc-completion-reports/pr44-repo-hygiene-completion-report.md) |
| [#42](https://github.com/jdsaire/designops/pull/42) | — | 19 Oct 2026 | Each brief explains its solution in three illustrated reasons; Brief 01 gains its context | [plan](docs/v4/cc-plans/Plan-PR42-SolutionAct.md) · [report](docs/v4/cc-completion-reports/pr42-solution-act-completion-report.md) |

The full list, from the first pull request: [`CHANGELOG.md`](CHANGELOG.md).

## License

© 2026 Juan Diego Saire. All rights reserved. The text, images, design and code of this site and its repository may not be copied or reused without written permission. See [LICENSE](LICENSE).
