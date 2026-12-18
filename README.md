# designops: JD·SAIRE AI LAB Portfolio Hub & Design System

[![License: All Rights Reserved](https://img.shields.io/badge/License-All%20Rights%20Reserved-333333.svg)](LICENSE)
[![Release: v1.10.1](https://img.shields.io/badge/Release-v1.11.1-742c8a.svg)](CHANGELOG.md)
[![CI](https://github.com/jdsaire/designops/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml)
[![i18n: 1,781 keys EN/ES](https://img.shields.io/badge/i18n-1%2C781%20keys%20EN%2FES-1D76DB.svg)](DICTIONARIES.md)

**Live Site:** [jdsaire.com](https://jdsaire.com/) · **English Edition:** [jdsaire.com/en/](https://jdsaire.com/en/) · **Design System:** [jdsaire.com/design-system/](https://jdsaire.com/design-system/) · **GitHub Profile:** [github.com/jdsaire](https://github.com/jdsaire) · **LinkedIn:** [linkedin.com/in/jdsaire](https://linkedin.com/in/jdsaire/)  
**Author:** Juan Diego Saire, AI Product & Experience Engineer ([JD·SAIRE AI LAB](https://jdsaire.com/history/#lab), an independent product lab, Lima, Peru)

| Desktop (`1440px`) | Mobile (`390px`) |
| :---: | :---: |
| ![JD·SAIRE AI LAB desktop landing view at 1440px showing navigation, hero typography, and bilingual positioning](docs/media/preview-desktop.webp) | ![JD·SAIRE AI LAB mobile landing view at 390px showing responsive header, hero typography, and menu toggle](docs/media/preview-mobile.webp) |

---

## 1. Overview, Domain Problem & Portfolio Showcase

**designops** is the bilingual (Spanish canonical root `/` and English mirror `/en/`), zero-build source repository behind [jdsaire.com](https://jdsaire.com/). It serves twelve canonical routes mirrored across both languages (`24` indexable URLs): an interactive portfolio hub, four engineering case-study briefs, two dedicated service pages (`Forward Deployed Engineer` and `AI Educator`), a live Design System showcase, a bilingual Résumé PDF viewer, a two-arc History timeline, and strict Content Security Policy (CSP) protected Contact and Feedback forms.

* **What the system does:** Serves static Spanish HTML at the root (`/...`) for the primary audience and Open Graph previews while publishing compiled English mirrors under `/en/...` (`hreflang="x-default"`), complete with reciprocal `hreflang` alternates, lightweight `noindex` redirects from legacy `/es/...` paths, automatic client HTML cache synchronization ([`assets/version.json`](assets/version.json)), and direct links to six standalone public software repositories.
* **Why this architecture:** Vanilla ES modules, explicit CSS cascade layers, a three-tier JavaScript Object Notation (JSON) localization engine, and a deterministic bilingual HTML compiler ([`tools/locales.py`](tools/locales.py)) run straight from disk without a bundler, framework runtime, or server rewrite rules, while automated Python and headless Chromium gates prevent copy drift, broken links, and layout regressions.
* **What trade-offs were made:** Avoiding a runtime bundler requires explicit `?v=X.Y.Z` cache-bust query strings plus a light post-load `assets/version.json` check to overcome GitHub Pages' `max-age=600` HTML TTL, lightweight static meta-refresh stubs for `/es/` and retired Uniform Resource Locators (URLs), and deterministically compiled [`en/`](en/README.md) mirrors and [`es/`](es/README.md) redirect stubs validated by CI (detailed in [Section 3](#3-architectural-decisions--trade-offs)).
* **How we know it works:** Every pull request to `main` passes eight standard-library Python checks (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`, `locales.py --check`, `release.py --check`) plus a `48`-cell headless Chromium regression matrix (`tools/regress.mjs`) covering all twelve routes across `1440x900` and `390x844` viewports, dark/light themes, native `/` (ES) and `/en/` (EN) rendering, `<a href>` locale switching, `/es/` redirect stubs, `version.json` cache-sync reloading, and interactive modals.

**Single biggest technical challenge:** Guaranteeing instant, flicker-free Spanish-first root delivery, English `/en/` parity, stale-cache convergence across static CDN TTLs, and `1,781`-key dictionary consistency across `24` indexable pages spanning four directory depths (`0` through `3`) without a runtime framework or duplicated CSS, JavaScript, JSON, or media assets, while keeping every inline `<script>` SHA-256 hash verified (`SR-2`). The site solves this through explicit `data-nav-depth` / `localePrefix` resolution ([`assets/js/core/paths.js`](assets/js/core/paths.js)), URL-authoritative `getPageLang()` hydration paired with post-load `assets/version.json` synchronization ([`assets/js/core/i18n.js`](assets/js/core/i18n.js)), deterministic static compilation ([`tools/locales.py`](tools/locales.py)), and automated Continuous Integration (CI) checks.

### The Four Briefs & Companion Live Properties

Each brief on [jdsaire.com](https://jdsaire.com/) documents one case study in Spanish (`/work/...`) and English (`/en/work/...`) and links reciprocally to its standalone repository and live demo where applicable:

| Brief | Live Brief URL | Repo Source | Summary & Companion Links |
|---|---|---|---|
| **Brief 01 · AccreditaPass · Sports** | [jdsaire.com/work/accreditapass/](https://jdsaire.com/work/accreditapass/) | [`work/accreditapass/`](work/accreditapass/README.md) | Press-accreditation tracker across multi-venue tournament operations. Standalone repo: [`jdsaire/accreditapass`](https://github.com/jdsaire/accreditapass) (`v1.0.1`) · Demo: [jdsaire.github.io/accreditapass/](https://jdsaire.github.io/accreditapass/) |
| **Brief 02 · Trust & Verify · Banking** | [jdsaire.com/work/trust-verify-brief/](https://jdsaire.com/work/trust-verify-brief/) | [`work/trust-verify-brief/`](work/trust-verify-brief/README.md) | Payment-confirmation verification flow against simulated ledger records. Standalone repo: [`jdsaire/trust-verify`](https://github.com/jdsaire/trust-verify) (`v1.0.1`) · Demo: [jdsaire.github.io/trust-verify/](https://jdsaire.github.io/trust-verify/) |
| **Brief 03 · TUUA Transfer · Airport** | [jdsaire.com/work/airport/](https://jdsaire.com/work/airport/) | [`work/airport/`](work/airport/README.md) | Web payment flow prototype and stakeholder alignment study for an international transfer passenger fee. Design brief only (no standalone code repository). |
| **Brief 04 · Portfolio · Software** | [jdsaire.com/work/portfolio-evolution/](https://jdsaire.com/work/portfolio-evolution/) | [`work/portfolio-evolution/`](work/portfolio-evolution/README.md) | Multi-page architecture, `1,781`-key i18n split, deterministic bilingual compiler, and automated quality gates behind this site. Source repo: [`jdsaire/designops`](https://github.com/jdsaire/designops) (`v1.11.1`) · Live: [jdsaire.com/](https://jdsaire.com/) |

### Public Portfolio Repositories (`6` Public Showcase Repositories)

| # | Repository | Release / Build Status | License | Live / Brief Link | Engineering Scope |
|:-:|:---|:---|:---|:---|:---|
| **1** | [`jdsaire/designops`](https://github.com/jdsaire/designops) | `v1.10.1` · Active | `All Rights Reserved` | [jdsaire.com/](https://jdsaire.com/) | Bilingual `/` (ES) + `/en/` (EN) portfolio hub, Design System, `4` briefs, History Time Portal, Forward Deployed Engineer & AI Educator pages, `version.json` cache sync (`1,781` keys, `48`-cell Chromium CI) |
| **2** | [`jdsaire/accreditapass`](https://github.com/jdsaire/accreditapass) | `v1.0.1` · Public Baseline | `All Rights Reserved` | [Demo](https://jdsaire.github.io/accreditapass/) · [Brief 01](https://jdsaire.com/work/accreditapass/) | Blazor WebAssembly + ASP.NET Core 10 Web API & SignalR (`545` xUnit/bUnit tests, `EN`/`ES`/`PT`) |
| **3** | [`jdsaire/trust-verify`](https://github.com/jdsaire/trust-verify) | `v1.0.1` · Public Baseline | `All Rights Reserved` | [Demo](https://jdsaire.github.io/trust-verify/) · [Brief 02](https://jdsaire.com/work/trust-verify-brief/) | React 19 + TypeScript + Vite verification state machine (`52` Vitest assertions, `EN`/`ES`) |
| **4** | [`jdsaire/fullstack_c8_safevault`](https://github.com/jdsaire/fullstack_c8_safevault) | `v1.0.0` · Public Baseline | `Apache-2.0` | [Demo](https://jdsaire.github.io/fullstack_c8_safevault/) | ASP.NET Core 8.0 + SQLite RBAC, BCrypt, and input-allowlist lab (`28` NUnit assertions) |
| **5** | [`jdsaire/ibm_rag_c10_connoisseur`](https://github.com/jdsaire/ibm_rag_c10_connoisseur) | `In Progress · v0.1.0-dev S0` | `Apache-2.0` | [Open Issues `#1`-`#6`](https://github.com/jdsaire/ibm_rag_c10_connoisseur/issues) | Python `S0` starter baseline for multimodal RAG, bounded orchestration, and Model Context Protocol (MCP) (`1` smoke test; `M1`-`M4` queued) |
| **6** | [`jdsaire/ibm_fsjs_c11_giftlink`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink) | `S1 Backend Complete (v0.1.0) · S2 Frontend In Progress` | `Apache-2.0` | [Open S2 Issues `#6`-`#21`](https://github.com/jdsaire/ibm_fsjs_c11_giftlink/issues) | Node.js 26 / Express 5 REST API, MongoDB 8.2.12 seed pipeline, JWT auth, and AFINN sentiment (`34` `node --test` checks) |

### Canonical Site Pages (`24` Indexable `/` ES & `/en/` EN URLs in `sitemap.xml`)

Main ([`index.html`](index.html), `/en/`), [History](history/README.md) (`/history/`, `/en/history/`), [Résumé](resume/README.md) (`/resume/`, `/en/resume/`), [Contact](contact/README.md) (`/contact/`, `/en/contact/`), [Feedback](feedback/README.md) (`/feedback/`, `/en/feedback/`), [Design System](design-system/README.md) (`/design-system/`, `/en/design-system/`), [Forward Deployed Engineer](services/forward-deployed-engineer/README.md) (`/services/forward-deployed-engineer/`, `/en/services/forward-deployed-engineer/`), [AI Educator](services/ai-educator/README.md) (`/services/ai-educator/`, `/en/services/ai-educator/`), and the four briefs under [`work/`](work/README.md) share unified navigation, theme switching, legal overlays, reciprocal `hreflang` alternates (`x-default` on `/en/`), and `<a href>` bilingual controls. All `12` former [`es/`](es/README.md) paths plus the `5` retired root slugs (`about/`, `report/`, and legacy `work/*/` indexed in [`work/README.md`](work/README.md#retired-addresses)) serve static `noindex, follow` redirect stubs.

---

## 2. System Architecture (5 Functional Layers)

```text
+-----------------------------------------------------------------------------------+
| 1. UI, Semantic Markup & Design System Layer                                      |
|    - 24 indexable pages (12 ES at / + 12 /en/ EN, depth 0-3) + 17 redirect stubs  |
|    - 41 CSS modules (base tokens, shared chrome/prism icons, page layouts)        |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 2. Client Runtime, i18n & Cache-Sync Layer (assets/js/ + assets/version.json)     |
|    - 29 vanilla ES modules: paths.js (isEnSubtree + localePrefix), i18n.js        |
|      (URL-authoritative merge + post-load version.json cache reload), theme, nav  |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 3. External Services, Security & Discovery Layer                                  |
|    - Web3Forms static submissions (contact/, feedback/) under SR-1 textContent    |
|    - Per-page CSP SHA-256 meta policies (SR-2), JSON-LD, hreflang, 24-URL sitemap |
|    - Cookieless Cloudflare Web Analytics + PDF.js mobile resume sheet viewer      |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 4. Bilingual Dictionaries, Governed Media & Governance Ledger                     |
|    - 16 EN/ES dictionary pairs (1,781 keys per language mapped in DICTIONARIES.md)|
|    - 38 manifest-governed WebP rasters (imagery-manifest.json) + 12 OG PNG cards  |
|    - docs/ v1-v4 plans, completion reports, specs, and standing rules (SR-1..SR-8)|
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 5. Automated CI Gates & Static Hosting (.github/workflows/ & tools/)              |
|    - 8 Python validators (authorship, parity, links, orphans, order, img, loc, rel|
|    - 48-cell headless Chromium matrix (tools/regress.mjs -> verify PR check)      |
|    - static.yml deploy, release.yml auto-release & release.py --verify-live       |
+-----------------------------------------------------------------------------------+
```

---

## 3. Architectural Decisions & Trade-Offs

| Decision | Alternative Considered | Rationale | Trade-Off |
|---|---|---|---|
| **Zero-build vanilla ES modules + per-page CSS cascade (`IA-CONVENTION.md`) + `version.json` sync** | Bundling with Vite/Next.js or relying solely on `max-age=600` browser TTLs | Keeps all `24` indexable pages inspectable from disk while synchronizing stale browser HTML caches once post-deploy via `assets/version.json` (`cache: 'no-store'` + single `cache: 'reload'`) | Requires `?v=X.Y.Z` query strings plus matching `assets/version.json`, enforced by `tools/release.py` and `tools/regress.mjs` |
| **Three-tier JSON dictionaries (`1,781` keys) + [`tools/locales.py`](tools/locales.py) compiler** | English root with JS client redirect to Spanish, or hand-maintained `/en/` HTML | Serves Spanish natively from byte `0` at `/` for primary sharing/Open Graph while compiling static `/en/` mirrors (`hreflang="x-default"`) and `/es/` `noindex` stubs with `0` duplicated assets | Changing root templates, dictionaries, or inline CSP hashes requires re-running `python3 tools/locales.py --write` (enforced by `--check` in CI) |
| **Explicit `data-nav-depth` + `localePrefix` resolution (`paths.js`) + static redirect stubs** | Root-absolute `/assets/` paths or client-side router | Keeps root Spanish routes (`depth` `0`–`2`) and `/en/` English mirrors (`depth` `1`–`3`) portable across apex `jdsaire.com/` or subpath hosting | Former `/es/` and retired routes maintain lightweight `noindex, follow` stubs so bookmarks preserve query strings and hashes without `404` |
| **Zero-dependency Python validators + `48`-cell Chromium CI matrix (`ci.yml`)** | Manual visual spot checks before merge | Verifies dictionary parity, relative links, `/en/` & `/es/` sync, release parity, `--verify-live`, manifest budgets, CSP hashes, `SR-6`/`SR-7`/`SR-8`, and overflow on every PR | Changing site strings, route trees, or visual chrome requires updating `DICTIONARIES.md`, compiled locales, and `tools/regress.mjs` in lockstep (`SR-4`) |

---

## 4. Quantified Scope & Repository Structure

All counts below are verified directly against disk and automated validator runs:

* **Canonical Pages & HTML Surfaces:** `24` indexable pages listed in [`sitemap.xml`](sitemap.xml) (`12` Spanish canonical routes at `/` across depth `0`, `1`, `2` + `12` static English mirrors under [`en/`](en/README.md) across depth `1`, `2`, `3`), `17` `noindex` redirect stubs (`12` [`es/`](es/README.md) meta-refresh + JS stubs -> `/` + `5` retired root slugs), and `3` organism spec HTML specimens in [`docs/v3/organisms/`](docs/v3/README.md) (`44` total HTML files).
* **Bilingual Engine ([`DICTIONARIES.md`](DICTIONARIES.md)):** `16` English/Spanish JSON pairs totaling `1,781` keys per language (`0` parity failures, `0` missing keys, `0` shadows, `0` fallback mismatches, `0` orphans, `0` out-of-place keys).
* **Frontend Assets ([`assets/`](assets/README.md)):** `41` CSS files (`base/`, `shared/`, `pages/`), `29` ES modules (`core/`, `pages/`, `main.js`), `version.json` live SemVer manifest, `38` manifest-governed WebP rasters ([`imagery-manifest.json`](assets/img/imagery-manifest.json)), `12` Open Graph PNG cards (`assets/img/og/`), `2` self-hosted Archivo WOFF2 fonts, and `2` EN/ES PDF CVs.
* **Automated Verification ([`tools/`](tools/README.md)):** `8` standard-library Python validators + `1` Node.js Chromium matrix runner, executing a `48`-cell verification matrix (`12` routes x `4` viewport/locale/theme combinations) plus native `/` (ES) + `/en/` (EN) hreflang/canonical, switcher click-through, `/es/` redirect stub, `version.json` cache-sync reload, `sitemap.xml`, modal animation, favicon/OG, footer/release parity, live deploy (`--verify-live`), and sole-author checks.
* **Markdown & Documentation Ledger:** `217` Markdown files with verified relative links (`python3 tools/links.py`, `0` broken).

```text
designops/
├── .github/                  # Governance INDEX.md, hooks, templates, ci.yml, static.yml & release.yml
├── .well-known/              # security.txt disclosure pointer
├── assets/                   # Shared CSS (39), ES modules (28), version.json, i18n, images, fonts & CVs
├── contact/ & feedback/      # CSP-derived Web3Forms pages + EN/ES dictionaries
├── design-system/            # Interactive Design System specimen page (6 sections, SR-6/SR-7/SR-8)
├── docs/                     # Project ledger (v1-v4), specs, SR-1..SR-8 rules, media/ WebP previews
├── en/                       # Deterministic static English mirrors (12 pages, depth 1-3, 0 duplicated assets)
├── es/                       # Deterministic /es/ noindex redirect stubs -> / (12 stubs preserving query + hash)
├── history/ & resume/        # Two-arc Lab/Pre-Lab timeline & bilingual PDF CV viewer
├── i18n/                     # Main landing page EN/ES dictionaries (104 keys)
├── services/                 # Shared Services conversion chassis + Forward Deployed Engineer & AI Educator pages
├── tools/                    # 8 Python integrity scripts (locales.py, release.py, ...) + 48-cell regress.mjs
├── work/                     # 4 self-contained case-study briefs + 3 retired redirect stubs
├── CHANGELOG.md              # Full PR-by-PR ledger oldest first (#1 through latest)
├── DICTIONARIES.md           # Authoritative 16-pair / 1,781-key i18n map
├── LICENSE                   # All Rights Reserved legal notice
├── README.md                 # Portfolio hub architecture, showcase & verification guide
├── index.html                # Main Spanish landing page (jdsaire.com/)
├── robots.txt & sitemap.xml  # Crawler rules and 24-URL ES/EN hreflang sitemap
├── about/ & report/          # Retired depth-1 redirect stubs -> history/ & feedback/
└── CNAME & .nojekyll         # Custom domain apex (jdsaire.com) and GitHub Pages static marker
```

---

## 5. Environment Disclosure & Known Limits

* **Static Hosting Only:** `jdsaire.com` is served as static files via GitHub Pages (`CNAME`) behind Cloudflare DNS/proxy. There is no custom backend server, database, or user session store; user theme/language state and `jds-ver-sync` reload guards reside strictly in browser `localStorage` and `sessionStorage` and can be cleared via the footer Privacy Choices dialog.
* **Third-Party Static Forms & Analytics:** `contact/` and `feedback/` submit payloads to Web3Forms under strict per-page CSP meta tags (`SR-2`) and `SR-1` text-only DOM rules. Site analytics use cookieless Cloudflare Web Analytics (`0` cookies).
* **Portfolio Brief & Capstone Boundaries:** `AccreditaPass` and `Trust & Verify` link to live standalone demonstrations built on simulated fixtures (`SIMULATED DATA`). `TUUA Transfer` (`work/airport/`) documents a designed web payment flow prototype rather than a live airport deployment. `ibm_rag_c10_connoisseur` (`v0.1.0-dev S0`) and `ibm_fsjs_c11_giftlink` (`v0.1.0 S1`) remain in active development and are linked transparently at their current milestones.
* **CSP Meta Limits:** Because GitHub Pages does not emit custom HTTP response headers, `frame-ancestors`, `sandbox`, and `report-to` remain outside meta-tag CSP enforcement (`docs/v4/STANDING-RULES.md#sr-2`).

---

## 6. Run & Verify Locally (`<=5` Steps)

Requires **Python 3.12+** (standard library only for all eight Python validators) and **Node.js 22+** with Chromium or Google Chrome for the `48`-cell browser matrix:

```bash
# 1. Clone the repository and activate local authorship hooks
git clone https://github.com/jdsaire/designops.git && cd designops && git config core.hooksPath .github/hooks

# 2. Run all 8 Python static-integrity gates (authorship, 1,781 EN/ES keys, links, orphans, strict order, imagery, / + /en/ + /es/ parity & CSP, release/footer parity)
python3 tools/authorship.py --range HEAD~1..HEAD --allow-github-merge-committer && python3 tools/parity.py && python3 tools/links.py && python3 tools/orphans.py && python3 tools/order.py --strict && python3 tools/imagery.py && python3 tools/locales.py --check && python3 tools/release.py --check

# 3. Install Playwright outside the repository tree
mkdir -p /tmp/pw-local && npm --prefix /tmp/pw-local install --no-save playwright-core

# 4. Run the parallel 48-cell headless Chromium regression matrix (or --fast / --routes for rapid local checks)
NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --out /tmp/regress-out --screenshots failures
# Fast 24-cell cross-axis check or post-deploy live rollout check:
# NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --fast --screenshots none
# python3 tools/release.py --verify-live

# 5. (Optional) Preview the static site locally
python3 -m http.server 8080
```

---

## 7. Latest Changes (Latest `5` Releases)

| PR | Version | Merged | What a reader sees | Plan · Report |
|---|---|---|---|---|
| [#124](https://github.com/jdsaire/designops/pull/124) | v1.11.1 | 18 Dec 2026 | Reconciled Brief 01 (`work/accreditapass/`, Spanish `/` + compiled `/en/`, `Closes #77`): Editorial Brief Hero (`AccreditaPass` H1, neutral `.sim-notice`, `.ctaset` + `ui_ten_sec_version` above `4`-metric `.proofstrip`, Phase 1 without `<audio>`), neutral governing-body disclosure, Act `04` synced to `v1.0.1` (`8` routes, `12` components, `308` UI keys, `8` HTTP routes, `CORS + 3` middleware, `/design-system/` link), localized Gantt `scheduleOrganism()`, `3` EXIF-free `SR-5` `3:2` WebP pairs (`assets/img/briefs/accreditapass/`, retiring `act3-01..03.svg`), localized Light-mode Group H Matches / Partidos previews (pure-CSS tablet bezel `>=768px`, frameless `<768px`), `.hlr--story.hlr--3`, full-width `3`-item `.brief-faq` (`1:1` `FAQPage`) & `.brief-conv` (`FDE` + `Résumé`), `186` EN/ES keys, `SR-3` synced, `48/48` pass, and `v1.11.1` parity | — |
| [#123](https://github.com/jdsaire/designops/pull/123) | v1.11.0 | 18 Dec 2026 | Shipped Briefs Foundation (PR 0) unblocking parallel Work Briefs `01–04` (`#77`–`#80`): added [`brief-chassis.css`](assets/css/shared/brief-chassis.css) (`HERO-3` Editorial Brief Hero, `min-height: auto`, `1–2L` EN/ES `H1` clamp, quiet outline `.kw` chips, Dark/Light AA fixes, `.sim-notice`/`.proofstrip`/`.ui-specimen`/`.brief-faq`/`.brief-conv`/`.imagery-note`; `SR-2` inline `<style>` hashes preserved), dormant [`brief-audio.{css,js}`](assets/css/shared/brief-audio.css) (`#106` contract via `rootPrefix`), [`dashboard-organism.spec.md`](docs/v4/organisms/dashboard-organism.spec.md) (`.hlr--story`), `4` EXIF-free `SR-5` `3:2` WebP pairs (`more-0{1..4}-*-{480,800}.webp`, retiring `assets/img/work/*.svg`, zero `.dl__tag`, `.imagery-note`), recursive `assets/img/briefs/` + critical budgets in [`tools/imagery.py`](tools/imagery.py), conditional `FAQPage` 1:1 check + separated `fetchedImgBytes` in [`tools/regress.mjs`](tools/regress.mjs) (`48/48`), and `v1.11.0` parity | [plan](docs/v4/plans/Plan-v1110-BriefsFoundation.md) · [report](docs/v4/completion-reports/v1110-briefs-foundation-completion-report.md) |
| [#121](https://github.com/jdsaire/designops/pull/121) | v1.10.1 | 18 Dec 2026 | Promoted Spanish to the static default at `/` across all `12` canonical routes (`lang="es"`, `og:locale="es_ES"`, Spanish `<title>`/`<meta>`/`inLanguage: "es"` JSON-LD, Spanish CV fallback) paired with compiled English mirrors under [`en/`](en/README.md) (`lang="en"`, `hreflang="x-default"` = `/en/...`, `24`-URL `sitemap.xml`) while turning [`es/`](es/README.md) into `noindex, follow` redirect stubs preserving `?query` + `#hash`; renamed compiler to [`tools/locales.py`](tools/locales.py) (`41` CSP files verified), inverted `localePrefix` routing ([`paths.js`](assets/js/core/paths.js)), added [`assets/version.json`](assets/version.json) + client post-load cache auto-sync ([`i18n.js`](assets/js/core/i18n.js)) and `python3 tools/release.py --verify-live`, updated validators & `regress.mjs` (`48/48`), synced `SR-4`, and bumped `v1.10.1` parity | [plan](docs/v4/plans/Plan-v1101-EsRootCacheSync.md) · [report](docs/v4/completion-reports/v1101-es-root-cache-sync-completion-report.md) |
| [#120](https://github.com/jdsaire/designops/pull/120) | v1.10.0 | 18 Dec 2026 | Shipped static Spanish locale URLs (`/es/...`) across all `12` canonical routes paired with English `/` (`24` indexable URLs total, `Closes #68`), reciprocal `hreflang="en\|es\|x-default"`, `canonical`, `og:locale` / `og:locale:alternate`, and localized `<title>`/`<meta>`/`inLanguage: "es"` JSON-LD while keeping the `5` retired stubs EN-only and Draft PR `#109` untouched; added deterministic `tools/locale_es.py` (`--write` / `--check` in CI, `29`-file `SR-2` CSP SHA-256 verifier, `0` duplicated assets) and [`tools/release.py`](tools/release.py) + [`.github/workflows/release.yml`](.github/workflows/release.yml) (`--check` in CI, `--bump`, auto-publishing `Latest` GitHub Releases on merge to `main`); switched to URL-authoritative `getPageLang()` + crawlable `<a href>` switchers (`paths.js` depth `3`, `i18n.js`, `navchrome.js`, `legal.js`, `cv.js`, `dropdown.css`), `24`-URL `sitemap.xml`, `48`-cell native `/es/` `regress.mjs` checks, `16`-cell `SR-3` brief parity, `#119` ledger close, and `v1.10.0` parity | [plan](docs/v4/plans/Plan-v1100-EsLocaleHreflang.md) · [report](docs/v4/completion-reports/v1100-es-locale-hreflang-completion-report.md) |
| [#119](https://github.com/jdsaire/designops/pull/119) | v1.9.0 | 18 Dec 2026 | Rebuilt `/history/` on the real `designops` UI chassis (`Closes #118`, `Partial #82`, `Partial #89`): upgraded `#lab` Hero 1 (`100svh` ambient stage, `0px` `HERO-3` rail, scroll cue, `44×44` pause toggle) and unified `#pre-lab` Portal Hero over looping `sec-history.mp4` (`media-src 'self'` CSP, retiring `.arc-th`); inserted the 6-cell `SR-8` sticky `nav[data-idx]` index chassis (`8` index routes total); generated six `SR-5` dark-editorial `3:2` `480w`/`800w` `WebP` pairs (`30` manifest rasters), restored `<768px` `.dl__cta` visibility (`:has(+ .ctaset)` brief guard), and routed Slide 03 CTAs to `/services/forward-deployed-engineer/` and `/services/ai-educator/`; delivered `>=768px` Evolved Direction B 2-tier spine (+ `GiftLink S1`, `SafeVault`, and `160×160` `microsoft-fullstack.webp`), `<768px` mobile parity, `.hlr--story` infographic boards, `@graph` `ProfilePage` schema, 6-card `#history-next` Derivation Hub, `1,781` EN/ES keys, `#117` ledger sync, and `v1.9.0` parity across all `12` pages | [plan](docs/v4/plans/Plan-v190-HistoryTimePortal.md) · [report](docs/v4/completion-reports/v190-history-time-portal-completion-report.md) |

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
