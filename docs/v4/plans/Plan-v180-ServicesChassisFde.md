# Plan · v1.8.0 · Shared Services Chassis & Forward Deployed Engineer (`/services/forward-deployed-engineer/`)

**Target SemVer:** `v1.8.0` · **Branch:** `feat/v180-services-chassis-fde` (from `main` @ `fac27c3`) · **Issues:** Partial #97

## Scope

1. **Shared Services Conversion Chassis**
   - Add reusable six-section stylesheet [`../../../assets/css/pages/services/service.css`](../../../assets/css/pages/services/service.css) (Scorpio Hero, Audience Pain/Trigger Grid, Four-Stage Matrix + Boundaries, Curated Proof Strip + Credentials/Foundations Bar, Native `<details>` FAQ + Provenance Aside, Pre-Scoped `CTA-D` Closing Band) adhering to editorial dark/light polarity (`SR-7` hairline borders in both themes) and Archivo typography.
   - Add shared page bootstrap [`../../../assets/js/pages/services/main.js`](../../../assets/js/pages/services/main.js) composing `i18n`, `theme`, `progress`, `navchrome`, `slogan`, `decoration`, and `legal`.
   - Document both directories cleanly (`assets/css/pages/services/README.md`, `assets/js/pages/services/README.md`).

2. **Dedicated Page · `01 · Forward Deployed Engineer` (`/services/forward-deployed-engineer/`)**
   - Publish [`../../../services/forward-deployed-engineer/index.html`](../../../services/forward-deployed-engineer/index.html) (`data-nav-depth="2"`, derived `SR-2` SHA-256 CSP, interim `og-01-main.png?v=2`, JSON-LD `@graph` with `Person`, `WebSite`, `BreadcrumbList`, `Service`, `WebPage`, and 5-question `FAQPage`).
   - Publish `91` bilingual EN/ES (`usted`) dictionary keys in [`../../../services/forward-deployed-engineer/i18n/fde.en.json`](../../../services/forward-deployed-engineer/i18n/fde.en.json) and [`../../../services/forward-deployed-engineer/i18n/fde.es.json`](../../../services/forward-deployed-engineer/i18n/fde.es.json).
   - Register `/services/forward-deployed-engineer/` in [`../../../sitemap.xml`](../../../sitemap.xml) and mark item 01 (`services/forward-deployed-engineer/`) active with `aria-current="page"` on its own navigation surface.

3. **Deferred to Follow-On Integration Release (`v1.8.3` / Issue `#100`)**
   - Global navigation `#servicesMenu` / `#overlayServicesMenu` links on the 10 pre-existing pages remain routed to `/contact/?service=...` until all three Services detail pages exist.
   - Footer `Services` map column, legal `terms_body` scope copy, Main `#services` card CTAs (`#100`), and dedicated `og-11..13-service-*.png` cards remain held for the final wiring release.

4. **Tooling, Regression CI & Release Hygiene**
   - Register `svc-fde` across [`../../../tools/parity.py`](../../../tools/parity.py), [`../../../tools/order.py`](../../../tools/order.py), [`../../../tools/orphans.py`](../../../tools/orphans.py), [`../../../tools/imagery.py`](../../../tools/imagery.py), and [`../../../tools/regress.mjs`](../../../tools/regress.mjs) (`44`-cell matrix, `v1.8.0` asset cache-bust parity across 11 canonical pages, JSON-LD `FAQPage` 1:1 DOM sync, `<details>` FAQ toggles, mobile overlay auto-expansion, reduced-motion, and Hero `CTA-D` -> `/contact/?service=fde` navigation).
