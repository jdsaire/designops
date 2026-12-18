# Completion report · v1.8.7 · Brief Hero Product+Function Clarity, Asset Byte Budgets & `@graph` Article Schema

**Branch:** `feat/v187-brief-hero-clarity-budgets` on `6217fad` · **Author:** jdsaire · **Issues:** `#65`, `#67` (`Closes #65`, `Closes #67`) · **Merge:** manual (Draft PR, pending review) · **Plan:** [`Plan-v187-BriefHeroClarityBudgets.md`](../plans/Plan-v187-BriefHeroClarityBudgets.md)

## What a reader now sees

- **Explicit product-and-function brief hero openings (`#65`):** Kept all four voice-led `<h1>` (`hero_title`) headlines, Home (`/`), History (`/history/`), and `#77`–`#80` story arcs untouched, while updating each brief's immediate opening `.hero__deck` sentence in English, formal Spanish (`usted` + solo first-person `yo`), and static HTML fallback markup (`1,690` EN/ES keys unchanged across `16` pairs):
  - **Brief 01 (`/work/accreditapass/`):** `AccreditaPass is my simulated press accreditation app guiding journalists through stadium access rules across the 2026 World Cup.` / `AccreditaPass es mi app simulada de acreditación de prensa que guía a periodistas sobre su acceso a estadios en el Mundial 2026.`
  - **Brief 02 (`/work/trust-verify-brief/`):** `Trust & Verify is my simulated merchant app checking whether a Yape payment on a customer's screen is real.` / `Trust & Verify es mi app simulada para comercios que comprueba si un pago con Yape en la pantalla del cliente es real.`
  - **Brief 03 (`/work/airport/`):** `I designed the TUUA Transfer web payment prototype for international connecting passengers at Lima Airport.` / `Diseñé el prototipo web de pago TUUA Transfer para pasajeros en conexión internacional en Lima Airport.`
  - **Brief 04 (`/work/portfolio-evolution/`):** `I evolved jdsaire.com across three versions, from 2023 templates to a bilingual design system and web platform built with AI.` / `Transformé jdsaire.com en tres versiones, de plantillas en 2023 a una plataforma web y Design System bilingüe con IA.`
- **Compressed payment capture & explicit brief byte budgets (`#67`):** Resampled [`work/trust-verify-brief/img/yape-receipt.jpg`](../../../work/trust-verify-brief/img/yape-receipt.jpg) via Lanczos from `1260×1915` (`286,608 B` / `279.9 KiB` with `7.8 KB` EXIF/Photoshop metadata) to `800×1216` (`2.05×` Retina density for `max-width: 23rem`, progressive `4:4:4` JPEG `quality=82`, stripped metadata) at **`114,265 B` (`111.6 KiB`, `-60.1%`)**, updating `<img width="800" height="1216">` in `<body>`. Enforced explicit brief asset budgets in [`tools/imagery.py`](../../../tools/imagery.py) and [`tools/regress.mjs`](../../../tools/regress.mjs), with [`assets/img/imagery-manifest.json`](../../../assets/img/imagery-manifest.json) cross-referencing brief-local governance in `scope`.
- **`@graph` `Article` + `BreadcrumbList` entity schema (`#67`):** Expanded `<script type="application/ld+json">` on all four briefs into formatted `@graph` blocks pairing canonical `Person` (`https://jdsaire.com/#person`), `WebSite` (`https://jdsaire.com/#website`), `BreadcrumbList` (`#breadcrumb`), and `Article` (`#article`) with `@id` reuse (`author`, `publisher`, `isPartOf`), verified publication/modification dates, and domain `about`/`mentions` nodes—omitting `Product`, `Offer`, `AggregateRating`, `OfferCatalog`, and fabricated `FAQPage` nodes while keeping all `SR-2` CSP SHA-256 hashes unchanged.
- **Release `v1.8.7` parity & `#116` closure:** Bumped `.footer__version` (`v1.8.7`) and `?v=1.8.7` query strings across all `12` canonical HTML pages; Draft PR `#109` (`/services/ai-web-architect/`) stays untouched.

## Measured Asset & Transfer Budgets (`#67`)

| Brief | Largest Brief Image (Cap `120 KiB`) | Total Brief Images `<img>` / HTML-ref (Cap `160 KiB`) | Static HTML-Ref Assets excl. HTML (Cap `360 KiB`) | Fresh Chromium Runtime Transfer EN / ES (Cap `560 KiB`) |
|---|---|---|---|---|
| `01 · AccreditaPass` | `5.4 KiB` (`front-end-evolution.svg`) | `17.2 KiB` / `18.1 KiB` | `216.3 KiB` | `407.4 KiB` / `410.1 KiB` |
| `02 · Trust & Verify` | `111.6 KiB` (`yape-receipt.jpg`) | `134.1 KiB` / `134.9 KiB` | `333.2 KiB` *(down from `501.5 KiB`)* | `536.3 KiB` / `538.4 KiB` |
| `03 · TUUA Transfer` | `5.4 KiB` (`front-end-evolution.svg`) | `22.5 KiB` / `23.4 KiB` | `216.1 KiB` | `453.4 KiB` / `454.7 KiB` |
| `04 · Portfolio` | `6.1 KiB` (`act3-03-releases.svg`) | `20.5 KiB` / `21.3 KiB` | `219.6 KiB` | `420.8 KiB` / `422.1 KiB` |

## Read Time Verification ([SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated))

Measured in live headless Chromium inside `<main>` with reveal panels, Gantt task lists, and Brief 03 `.net__meta` chip metadata opened (`ceil(words / 230)`):

| Brief | EN `1440` (`<main>` words · min) | EN `390` (`<main>` words · min) | ES `1440` (`<main>` words · min) | ES `390` (`<main>` words · min) | Authored (`EN D / EN M / ES D / ES M`) |
|---|---|---|---|---|---|
| `01 · AccreditaPass` | `1,994w · 9 min` | `1,145w · 5 min` | `2,295w · 10 min` | `1,290w · 6 min` | `9 / 5 / 10 / 6` |
| `02 · Trust & Verify` | `2,000w · 9 min` | `1,317w · 6 min` | `2,196w · 10 min` | `1,435w · 7 min` | `9 / 6 / 10 / 7` |
| `03 · TUUA Transfer` | `1,374w* · 6 min` | `1,356w* · 6 min` | `1,476w* · 7 min` | `1,469w* · 7 min` | `6 / 6 / 7 / 7` |
| `04 · Portfolio` | `1,630w · 8 min` | `1,128w · 5 min` | `1,677w · 8 min` | `1,150w · 5 min` | `8 / 5 / 8 / 5` |

*\*Brief 03 counts include all `.net__meta` stakeholder descriptions opened (`1,200 / 1,182 / 1,280 / 1,273` words excluding `.net__meta`), matching the `6 / 6 / 7 / 7` integers authored in `.read__n`.*

## Checks

- **Repository Python gates:** `tools/authorship.py --range origin/main..HEAD` (`commits: 5, failures: 0`), `tools/parity.py` (`{"parity": 0, "missing": 0, "shadow": 0, "fallback": 0}`, `failures: 0`), `tools/links.py` (`206 Markdown files, 0 broken`, `failures: 0`), `tools/orphans.py` (`16` dictionaries, `1,690` keys, `0` orphans), `tools/order.py --strict` (`out of place: 0`), and `tools/imagery.py` (`listed_files: 18`, `brief_files: 15`, `brief_max_img_kb: 134.9`, `brief_max_assets_kb: 333.2`, `failures: 0`).
- **Content policy ([SR-2](../STANDING-RULES.md#sr-2--the-contact-pages-content-policy-is-derived-not-templated)):** `HTMLParser` verification across all `12` canonical HTML pages confirmed `0` missing or mismatched CSP SHA-256 hashes.
- **Headless Chrome `48`-cell matrix (`node tools/regress.mjs --out /tmp/regress-out --screenshots modals`):** `12` canonical pages × `4` modes = `48/48` passed (`0` failures), enforcing `#65` brief hero clarity, `#67` `@graph` `Article` + `BreadcrumbList` entity reuse and zero banned schema types, `#67` image/transfer byte budgets, `.footer__version === "v1.8.7"`, and `?v=1.8.7` cache-bust parity.

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`CHANGELOG.md`](../../../CHANGELOG.md): Closed PR `#116` (`17 Dec 2026`, `v1.8.6`) and added `v1.8.7` Batch 2 entry.
- [`README.md`](../../../README.md): Updated `v1.8.7` badges and showcase references, closed `#116` in `Latest Changes`, and synced counts (`1,690` keys, `104` Main keys, `206` Markdown files).
- [`work/README.md`](../../../work/README.md), [`work/trust-verify-brief/README.md`](../../../work/trust-verify-brief/README.md), [`assets/img/README.md`](../../../assets/img/README.md), [`tools/README.md`](../../../tools/README.md): Documented `#67` brief byte budgets, compressed receipt specs, and `#65`/`#67` automated guards.
- [`DICTIONARIES.md`](../../../DICTIONARIES.md): Verified exact `1,690` EN/ES key totals across `16` dictionary pairs (unchanged).
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v187-BriefHeroClarityBudgets.md`](../plans/Plan-v187-BriefHeroClarityBudgets.md), and this completion report.
