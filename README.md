# designops: JD·SAIRE AI LAB Portfolio Hub & Design System

[![License: All Rights Reserved](https://img.shields.io/badge/License-All%20Rights%20Reserved-333333.svg)](LICENSE)
[![Release: v1.9.0](https://img.shields.io/badge/Release-v1.9.0-742c8a.svg)](CHANGELOG.md)
[![CI](https://github.com/jdsaire/designops/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml)
[![i18n: 1,781 keys EN/ES](https://img.shields.io/badge/i18n-1%2C781%20keys%20EN%2FES-1D76DB.svg)](DICTIONARIES.md)

**Live Site:** [jdsaire.com](https://jdsaire.com/) · **Design System:** [jdsaire.com/design-system/](https://jdsaire.com/design-system/) · **GitHub Profile:** [github.com/jdsaire](https://github.com/jdsaire) · **LinkedIn:** [linkedin.com/in/jdsaire](https://linkedin.com/in/jdsaire/)  
**Author:** Juan Diego Saire, AI Product & Experience Engineer ([JD·SAIRE AI LAB](https://jdsaire.com/history/#lab), an independent product lab, Lima, Peru)

| Desktop (`1440px`) | Mobile (`390px`) |
| :---: | :---: |
| ![JD·SAIRE AI LAB desktop landing view at 1440px showing navigation, hero typography, and bilingual positioning](docs/media/preview-desktop.webp) | ![JD·SAIRE AI LAB mobile landing view at 390px showing responsive header, hero typography, and menu toggle](docs/media/preview-mobile.webp) |

---

## 1. Overview, Domain Problem & Portfolio Showcase

**designops** is the bilingual (English and Spanish), zero-build source repository behind [jdsaire.com](https://jdsaire.com/). It serves twelve canonical pages across an interactive portfolio hub, four engineering case-study briefs, two dedicated service pages (`Forward Deployed Engineer` and `AI Educator`), a live Design System showcase, a bilingual Résumé PDF viewer, a two-arc History timeline, and strict Content Security Policy (CSP) protected Contact and Feedback forms.

* **What the system does:** Presents end-to-end product architecture briefs and live design-token specimens across dark and light themes in both English (`EN`) and Spanish (`ES`), while linking directly to six standalone public software repositories.
* **Why this architecture:** Vanilla ES modules, explicit CSS cascade layers, and a three-tier JavaScript Object Notation (JSON) localization engine run straight from disk without a bundler, framework runtime, or server rewrite rules, while automated Python and headless Chromium gates prevent copy drift, broken links, and layout regressions.
* **What trade-offs were made:** Avoiding a build step requires explicit `?v=X.Y.Z` cache-bust query strings on all twelve HyperText Markup Language (HTML) pages, lightweight static meta-refresh stubs for retired Uniform Resource Locators (URLs), and a small synchronous head script to hydrate cached Spanish dictionaries before the first paint (detailed in [Section 3](#3-architectural-decisions--trade-offs)).
* **How we know it works:** Every pull request to `main` passes six standard-library Python checks (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) plus a `48`-cell headless Chromium regression matrix (`tools/regress.mjs`) covering all twelve pages across `1440x900` and `390x844` viewports, dark/light themes, `EN`/`ES` switching, and interactive modals.

**Single biggest technical challenge:** Guaranteeing instant, flicker-free bilingual rendering, theme persistence, and `1,781`-key dictionary parity across twelve pages located at three directory depths (`0`, `1`, and `2`) without a static site generator or server-side routing, while keeping every inline `<script>` SHA-256 hash intact (`SR-2`). The site solves this through explicit `data-nav-depth` prefix resolution ([`assets/js/core/paths.js`](assets/js/core/paths.js)), a three-layer dictionary merge ([`assets/js/core/i18n.js`](assets/js/core/i18n.js)), localStorage-backed pre-paint head hydration, and deterministic Continuous Integration (CI) checks.

### The Four Briefs & Companion Live Properties

Each brief on [jdsaire.com](https://jdsaire.com/) documents one case study in English and Spanish and links reciprocally to its standalone repository and live demo where applicable:

| Brief | Live Brief URL | Repo Source | Summary & Companion Links |
|---|---|---|---|
| **Brief 01 · AccreditaPass · Sports** | [jdsaire.com/work/accreditapass/](https://jdsaire.com/work/accreditapass/) | [`work/accreditapass/`](work/accreditapass/README.md) | Press-accreditation tracker across multi-venue tournament operations. Standalone repo: [`jdsaire/accreditapass`](https://github.com/jdsaire/accreditapass) (`v1.0.1`) · Demo: [jdsaire.github.io/accreditapass/](https://jdsaire.github.io/accreditapass/) |
| **Brief 02 · Trust & Verify · Banking** | [jdsaire.com/work/trust-verify-brief/](https://jdsaire.com/work/trust-verify-brief/) | [`work/trust-verify-brief/`](work/trust-verify-brief/README.md) | Payment-confirmation verification flow against simulated ledger records. Standalone repo: [`jdsaire/trust-verify`](https://github.com/jdsaire/trust-verify) (`v1.0.1`) · Demo: [jdsaire.github.io/trust-verify/](https://jdsaire.github.io/trust-verify/) |
| **Brief 03 · TUUA Transfer · Airport** | [jdsaire.com/work/airport/](https://jdsaire.com/work/airport/) | [`work/airport/`](work/airport/README.md) | Web payment flow prototype and stakeholder alignment study for an international transfer passenger fee. Design brief only (no standalone code repository). |
| **Brief 04 · Portfolio · Software** | [jdsaire.com/work/portfolio-evolution/](https://jdsaire.com/work/portfolio-evolution/) | [`work/portfolio-evolution/`](work/portfolio-evolution/README.md) | Multi-page architecture, `1,781`-key i18n split, and automated quality gates behind this site. Source repo: [`jdsaire/designops`](https://github.com/jdsaire/designops) (`v1.9.0`) · Live: [jdsaire.com/](https://jdsaire.com/) |

### Public Portfolio Repositories (`6` Public Showcase Repositories)

| # | Repository | Release / Build Status | License | Live / Brief Link | Engineering Scope |
|:-:|:---|:---|:---|:---|:---|
| **1** | [`jdsaire/designops`](https://github.com/jdsaire/designops) | `v1.9.0` · Active | `All Rights Reserved` | [jdsaire.com/](https://jdsaire.com/) | Bilingual `EN`/`ES` portfolio hub, Design System, `4` briefs, History Time Portal, Forward Deployed Engineer & AI Educator pages (`1,781` keys, `48`-cell Chromium CI) |
| **2** | [`jdsaire/accreditapass`](https://github.com/jdsaire/accreditapass) | `v1.0.1` · Public Baseline | `All Rights Reserved` | [Demo](https://jdsaire.github.io/accreditapass/) · [Brief 01](https://jdsaire.com/work/accreditapass/) | Blazor WebAssembly + ASP.NET Core 10 Web API & SignalR (`545` xUnit/bUnit tests, `EN`/`ES`/`PT`) |
| **3** | [`jdsaire/trust-verify`](https://github.com/jdsaire/trust-verify) | `v1.0.1` · Public Baseline | `All Rights Reserved` | [Demo](https://jdsaire.github.io/trust-verify/) · [Brief 02](https://jdsaire.com/work/trust-verify-brief/) | React 19 + TypeScript + Vite verification state machine (`52` Vitest assertions, `EN`/`ES`) |
| **4** | [`jdsaire/fullstack_c8_safevault`](https://github.com/jdsaire/fullstack_c8_safevault) | `v1.0.0` · Public Baseline | `Apache-2.0` | [Demo](https://jdsaire.github.io/fullstack_c8_safevault/) | ASP.NET Core 8.0 + SQLite RBAC, BCrypt, and input-allowlist lab (`28` NUnit assertions) |
| **5** | [`jdsaire/ibm_rag_c10_connoisseur`](https://github.com/jdsaire/ibm_rag_c10_connoisseur) | `In Progress · v0.1.0-dev S0` | `Apache-2.0` | [Open Issues `#1`-`#6`](https://github.com/jdsaire/ibm_rag_c10_connoisseur/issues) | Python `S0` starter baseline for multimodal RAG, bounded orchestration, and Model Context Protocol (MCP) (`1` smoke test; `M1`-`M4` queued) |
| **6** | [`jdsaire/ibm_fsjs_c11_giftlink`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink) | `S1 Backend Complete (v0.1.0) · S2 Frontend In Progress` | `Apache-2.0` | [Open S2 Issues `#6`-`#21`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues) | Node.js 26 / Express 5 REST API, MongoDB 8.2.12 seed pipeline, JWT auth, and AFINN sentiment (`34` `node --test` checks) |

### Canonical Site Pages (`12` Pages in `sitemap.xml`)

Main ([`index.html`](index.html)), [History](history/README.md) (`/history/`), [Résumé](resume/README.md) (`/resume/`), [Contact](contact/README.md) (`/contact/`), [Feedback](feedback/README.md) (`/feedback/`), [Design System](design-system/README.md) (`/design-system/`), [Forward Deployed Engineer](services/forward-deployed-engineer/README.md) (`/services/forward-deployed-engineer/`), [AI Educator](services/ai-educator/README.md) (`/services/ai-educator/`), and the four briefs under [`work/`](work/README.md) share unified navigation, theme switching, legal overlays, and bilingual footer controls. Retired URLs (`about/`, `report/`, and the three legacy redirect stubs indexed in [`work/README.md`](work/README.md#retired-addresses)) remain as static meta-refresh stubs.

---

## 2. System Architecture (5 Functional Layers)

```text
+-----------------------------------------------------------------------------------+
| 1. UI, Semantic Markup & Design System Layer                                      |
|    - 12 canonical pages (depth 0, 1, 2) + 5 static meta-refresh redirect stubs    |
|    - 39 CSS modules (base tokens, shared chrome/prism icons, page layouts)        |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 2. Client Runtime, i18n & Navigation Layer (assets/js/)                           |
|    - 28 vanilla ES modules: paths.js (data-nav-depth), i18n.js (3-tier merge),    |
|      theme.js, navchrome.js, legal.js, progress.js, decoration.js, page modules   |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 3. External Services, Security & Discovery Layer                                  |
|    - Web3Forms static submissions (contact/, feedback/) under SR-1 textContent    |
|    - Per-page CSP SHA-256 meta policies (SR-2), JSON-LD, Open Graph, sitemap.xml  |
|    - Cookieless Cloudflare Web Analytics + PDF.js mobile resume sheet viewer      |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 4. Bilingual Dictionaries, Governed Media & Governance Ledger                     |
|    - 16 EN/ES dictionary pairs (1,781 keys per language mapped in DICTIONARIES.md)|
|    - 30 manifest-governed WebP rasters (imagery-manifest.json) + 12 OG PNG cards  |
|    - docs/ v1-v4 plans, completion reports, specs, and standing rules (SR-1..SR-8)|
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 5. Automated CI Gates & Static Hosting (.github/workflows/ & tools/)              |
|    - 6 Python validators (authorship, parity, links, orphans, strict order, imagery)|
|    - 48-cell headless Chromium matrix (tools/regress.mjs -> verify PR check)      |
|    - static.yml GitHub Pages deployment to https://jdsaire.com/ (CNAME)           |
+-----------------------------------------------------------------------------------+
```

---

## 3. Architectural Decisions & Trade-Offs

| Decision | Alternative Considered | Rationale | Trade-Off |
|---|---|---|---|
| **Zero-build vanilla ES modules + per-page CSS cascade (`IA-CONVENTION.md`)** | Bundling with Vite, Astro, or Next.js | Keeps all `12` canonical pages directly inspectable from disk with zero runtime dependencies and predictable cascade order | Requires explicit `?v=X.Y.Z` cache-bust query strings on CSS/JS links across pages when site code changes, enforced by `tools/regress.mjs` |
| **Three-tier JSON dictionary merge (`global` -> `regional` -> `page`) with pre-paint cache** | Generating separate static `/en/` and `/es/` HTML trees | Eliminates duplicated markup across `1,781` EN/ES keys and lets automated scripts enforce `0` parity, orphan, or ordering defects | First-visit Spanish loads run a compact synchronous head script to preload dictionaries and prevent layout shift |
| **Explicit `data-nav-depth` prefix resolution (`paths.js`) + static redirect stubs** | Root-absolute `/assets/` paths or client-side router | Ensures identical behavior whether hosted at custom domain apex `jdsaire.com/` or GitHub Pages subpath `/designops/` | Retired routes must preserve lightweight static meta-refresh HTML stubs (`about/`, `report/`, `work/*`) so external links never `404` |
| **Zero-dependency Python validators + `48`-cell Chromium CI matrix (`ci.yml`)** | Manual visual spot checks before merge | Verifies dictionary parity, relative links, manifest budgets, CSP violations, `SR-6`/`SR-7` design system rules, and horizontal overflow on every PR | Adding or changing site strings or visual chrome requires updating `DICTIONARIES.md` and `tools/regress.mjs` assertions in lockstep (`SR-4`) |

---

## 4. Quantified Scope & Repository Structure

All counts below are verified directly against disk and automated validator runs:

* **Canonical Pages & HTML Surfaces:** `12` canonical pages indexed in [`sitemap.xml`](sitemap.xml) (`1` root, `5` depth-1 subpages, `6` depth-2 pages across `4` briefs, `/services/forward-deployed-engineer/`, and `/services/ai-educator/`), `5` retired redirect stubs, and `3` organism spec HTML specimens in [`docs/v3/organisms/`](docs/v3/README.md) (`20` total HTML files).
* **Bilingual Engine ([`DICTIONARIES.md`](DICTIONARIES.md)):** `16` English/Spanish JSON pairs totaling `1,781` keys per language (`0` parity failures, `0` missing keys, `0` shadows, `0` fallback mismatches, `0` orphans, `0` out-of-place keys).
* **Frontend Assets ([`assets/`](assets/README.md)):** `39` CSS files (`base/`, `shared/`, `pages/`), `28` ES modules (`core/`, `pages/`, `main.js`), `30` manifest-governed WebP rasters ([`imagery-manifest.json`](assets/img/imagery-manifest.json)), `12` Open Graph PNG cards (`assets/img/og/`), `2` self-hosted Archivo WOFF2 fonts, and `2` EN/ES PDF CVs.
* **Automated Verification ([`tools/`](tools/README.md)):** `6` standard-library Python validators + `1` Node.js Chromium matrix runner, executing a `48`-cell verification matrix (`12` pages x `4` viewport/language/theme combinations) plus modal animation, favicon/OG, and sole-author checks.
* **Markdown & Documentation Ledger:** `207` Markdown files with verified relative links (`python3 tools/links.py`, `0` broken).

```text
designops/
├── .github/                  # Governance INDEX.md, hooks, user-story/PR templates, ci.yml & static.yml
├── .well-known/              # security.txt disclosure pointer
├── assets/                   # Shared CSS (39), ES modules (28), global/regional i18n, images, fonts & CVs
├── contact/ & feedback/      # CSP-derived Web3Forms pages + EN/ES dictionaries
├── design-system/            # Interactive Design System specimen page (6 sections, SR-6/SR-7/SR-8)
├── docs/                     # Project ledger (v1-v4), specs, SR-1..SR-8 rules, media/ WebP previews
├── history/ & resume/        # Two-arc Lab/Pre-Lab timeline & bilingual PDF CV viewer
├── i18n/                     # Main landing page EN/ES dictionaries (104 keys)
├── services/                 # Shared Services conversion chassis + Forward Deployed Engineer & AI Educator pages
├── tools/                    # 6 Python integrity scripts + 48-cell headless Chromium regress.mjs
├── work/                     # 4 self-contained case-study briefs + 3 retired redirect stubs
├── CHANGELOG.md              # Full PR-by-PR ledger oldest first (#1 through latest)
├── DICTIONARIES.md           # Authoritative 16-pair / 1,781-key i18n map
├── LICENSE                   # All Rights Reserved legal notice
├── README.md                 # Portfolio hub architecture, showcase & verification guide
├── index.html                # Main landing page (jdsaire.com/)
├── robots.txt & sitemap.xml  # Crawler rules and canonical 12-page sitemap
├── about/ & report/          # Retired depth-1 redirect stubs -> history/ & feedback/
└── CNAME & .nojekyll         # Custom domain apex (jdsaire.com) and GitHub Pages static marker
```

---

## 5. Environment Disclosure & Known Limits

* **Static Hosting Only:** `jdsaire.com` is served as static files via GitHub Pages (`CNAME`) behind Cloudflare DNS/proxy. There is no custom backend server, database, or user session store; user theme/language state resides strictly in browser `localStorage` and `sessionStorage` and can be cleared via the footer Privacy Choices dialog.
* **Third-Party Static Forms & Analytics:** `contact/` and `feedback/` submit payloads to Web3Forms under strict per-page CSP meta tags (`SR-2`) and `SR-1` text-only DOM rules. Site analytics use cookieless Cloudflare Web Analytics (`0` cookies).
* **Portfolio Brief & Capstone Boundaries:** `AccreditaPass` and `Trust & Verify` link to live standalone demonstrations built on simulated fixtures (`SIMULATED DATA`). `TUUA Transfer` (`work/airport/`) documents a designed web payment flow prototype rather than a live airport deployment. `ibm_rag_c10_connoisseur` (`v0.1.0-dev S0`) and `ibm_fsjs_c11_giftlink` (`v0.1.0 S1`) remain in active development and are linked transparently at their current milestones.
* **CSP Meta Limits:** Because GitHub Pages does not emit custom HTTP response headers, `frame-ancestors`, `sandbox`, and `report-to` remain outside meta-tag CSP enforcement (`docs/v4/STANDING-RULES.md#sr-2`).

---

## 6. Run & Verify Locally (`<=5` Steps)

Requires **Python 3.12+** (standard library only for all six Python validators) and **Node.js 22+** with Chromium or Google Chrome for the `48`-cell browser matrix:

```bash
# 1. Clone the repository and activate local authorship hooks
git clone https://github.com/jdsaire/designops.git && cd designops && git config core.hooksPath .github/hooks

# 2. Run all 6 Python static-integrity gates (authorship, 1,781 EN/ES keys, links, orphans, strict order, imagery)
python3 tools/authorship.py --range HEAD~1..HEAD --allow-github-merge-committer && python3 tools/parity.py && python3 tools/links.py && python3 tools/orphans.py && python3 tools/order.py --strict && python3 tools/imagery.py

# 3. Install Playwright outside the repository tree
mkdir -p /tmp/pw-local && npm --prefix /tmp/pw-local install --no-save playwright-core

# 4. Run the parallel 48-cell headless Chromium regression matrix (or --fast / --routes for rapid local checks)
NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --out /tmp/regress-out --screenshots failures
# Fast 24-cell cross-axis check or single-route smoke:
# NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --fast --screenshots none
# NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --routes /,/resume/ --screenshots none

# 5. (Optional) Preview the static site locally
python3 -m http.server 8080
```

---

## 7. Latest Changes (Latest `5` Releases)

| PR | Version | Merged | What a reader sees | Plan · Report |
|---|---|---|---|---|
| pending PR | v1.9.0 | pending merge | Rebuilt `/history/` on the real `designops` UI chassis (`Closes #118`, `Partial #82`, `Partial #89`): upgraded `#lab` Hero 1 (`100svh` ambient stage, `0px` `HERO-3` rail, scroll cue, `44×44` pause toggle) and unified `#pre-lab` Portal Hero over looping `sec-history.mp4` (`media-src 'self'` CSP, retiring `.arc-th`); inserted the 6-cell `SR-8` sticky `nav[data-idx]` index chassis (`8` index routes total); generated six `SR-5` dark-editorial `3:2` `480w`/`800w` `WebP` pairs (`30` manifest rasters), restored `<768px` `.dl__cta` visibility (`:has(+ .ctaset)` brief guard), and routed Slide 03 CTAs to `/services/forward-deployed-engineer/` and `/services/ai-educator/`; delivered `>=768px` Evolved Direction B 2-tier spine (+ `GiftLink S1`, `SafeVault`, and `160×160` `microsoft-fullstack.webp`), `<768px` mobile parity, `.hlr--story` infographic boards, `@graph` `ProfilePage` schema, 6-card `#history-next` Derivation Hub, `1,781` EN/ES keys, `#117` ledger sync, and `v1.9.0` parity across all `12` pages | [plan](docs/v4/plans/Plan-v190-HistoryTimePortal.md) · [report](docs/v4/completion-reports/v190-history-time-portal-completion-report.md) |
| [#117](https://github.com/jdsaire/designops/pull/117) | v1.8.7 | 17 Dec 2026 | Clarified all four brief opening `.hero__deck` sentences in EN and formal ES so every hero names its product and concrete function (`Closes #65`, `16`-cell `SR-3` read times synced), compressed `yape-receipt.jpg` (`279.9 KiB` -> `111.6 KiB`, `800×1216`, EXIF stripped), wired explicit brief image/transfer byte budgets into `imagery.py` and `regress.mjs`, expanded all four briefs' JSON-LD into `@graph` `Article` + `BreadcrumbList` schemas (`Closes #67`), synced `#116` ledger, and bumped `v1.8.7` parity across all `12` pages | [plan](docs/v4/plans/Plan-v187-BriefHeroClarityBudgets.md) · [report](docs/v4/completion-reports/v187-brief-hero-clarity-budgets-completion-report.md) |
| [#116](https://github.com/jdsaire/designops/pull/116) | v1.8.6 | 17 Dec 2026 | Replaced Services `01–03` and Secondary `History` / `Design System` thumbnails (`1,690` EN/ES keys), transcoded silent H.264 `+faststart` hover/autoplay loops (`sec-history.mp4`, `srv-03-webarch.mp4`), enforced the pause-play hide rule on non-hover cards (Work Card `04` and Services Card `01`), prototyped an exclusive `<768px` `#work` status filter inheriting `/history/` architecture, and bumped `v1.8.6` parity across all `12` pages | [plan](docs/v4/plans/Plan-v186-ThumbnailsWorkFilter.md) · [report](docs/v4/completion-reports/v186-thumbnails-work-filter-completion-report.md) |
| [#115](https://github.com/jdsaire/designops/pull/115) | v1.8.5 | 17 Dec 2026 | Replaced Main `#work` Card 02 (`Trust & Verify`, market stall) and Card 03 (`TUUA Transfer`, biometric airport gates) static thumbnails (`480w`/`800w` WebP) and transcoded silent `720×1280` H.264 `+faststart` preview videos (`Partial #82`), unified Cards 01–03 onto desktop hover/focus playback + mobile viewport autoplay + per-card `44×44` pause/play toggle (`1,683` keys) with `prefers-reduced-motion` safety, and added `?v=1.8.5` media cache-busting across Cards 01–03 plus `v1.8.5` parity across all `12` pages | [plan](docs/v4/plans/Plan-v185-WorkCardsMedia.md) · [report](docs/v4/completion-reports/v185-work-cards-media-completion-report.md) |
| [#114](https://github.com/jdsaire/designops/pull/114) | v1.8.4 | 16 Dec 2026 | Wired bilingual `<title>` (`<=60` chars) and EN/ES `description`, `og:*`, and `twitter:*` head metadata (`<=160` chars, `<hook> · Juan Diego Saire` on briefs) across all `10` remaining canonical pages (`Closes #63`, `Closes #64`), unified all `4` briefs onto `core/i18n.js` (`setPage([...])`) with recomputed `SR-2` script CSP hashes, replaced generic `Access Brief` anchors with product-and-function labels + `12` bilingual SVG `alt` attributes (`Closes #66`, `1,679` keys), extended `tools/regress.mjs`, synced `#113`, and bumped `v1.8.4` parity | [plan](docs/v4/plans/Plan-v184-BilingualHeadCrossBriefs.md) · [report](docs/v4/completion-reports/v184-bilingual-head-cross-briefs-completion-report.md) |

The complete history from pull request `#1` onward lives in [`CHANGELOG.md`](CHANGELOG.md).

---

## 8. Governance, Docs & Companion Links

* **Repository Governance:** [`.github/INDEX.md`](.github/INDEX.md) · [`.github/ISSUE_TEMPLATE/user-story.md`](.github/ISSUE_TEMPLATE/user-story.md) · [`.github/pull_request_template.md`](.github/pull_request_template.md)
* **Architecture & Standing Rules:** [`docs/README.md`](docs/README.md) · [`docs/v3/IA-CONVENTION.md`](docs/v3/IA-CONVENTION.md) · [`docs/v4/STANDING-RULES.md`](docs/v4/STANDING-RULES.md) · [`DICTIONARIES.md`](DICTIONARIES.md) · [`tools/README.md`](tools/README.md)
* **Public Portfolio Hub & Sibling Repositories:** [jdsaire.com](https://jdsaire.com/) · [github.com/jdsaire](https://github.com/jdsaire) · [`accreditapass`](https://github.com/jdsaire/accreditapass) · [`trust-verify`](https://github.com/jdsaire/trust-verify) · [`fullstack_c8_safevault`](https://github.com/jdsaire/fullstack_c8_safevault) · [`ibm_rag_c10_connoisseur`](https://github.com/jdsaire/ibm_rag_c10_connoisseur) · [`ibm_fsjs_c11_giftlink`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink)

---

## 9. Scope Notice & License

* **Scope Notice:** This repository contains the production source, bilingual copy dictionaries, design system specimens, verification tooling, and historical project ledger (`v1/`-`v4/`) for [jdsaire.com](https://jdsaire.com/), built and maintained by Juan Diego Saire inside JD·SAIRE AI LAB (an independent product lab).
* **License:** © 2026 Juan Diego Saire. All rights reserved. The text, images, design and code of this site and its repository may not be copied or reused without written permission. Third-party names and logos in the case studies belong to their owners and appear only to identify them. See [`LICENSE`](LICENSE).
