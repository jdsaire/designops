# Plan · v1.8.0 · AI Web Architect Page (`/services/ai-web-architect/`)

**Target SemVer:** `v1.8.0` · **Branch:** `feat/v180-services-web-architect` (from `main` @ `ac4d4f9`) · **Issues:** Partial #97

## Scope

1. **Dedicated Page · `03 · Founders & Businesses` (`/services/ai-web-architect/`)**
   - Reuse the v1.8.0 shared interactive Services conversion chassis ([`../../../assets/css/pages/services/service.css`](../../../assets/css/pages/services/service.css), [`../../../assets/js/pages/services/main.js`](../../../assets/js/pages/services/main.js), and [`../../../assets/js/pages/services/funnel.js`](../../../assets/js/pages/services/funnel.js)) without altering any pre-existing HTML pages or cache-bust tags.
   - Publish [`../../../services/ai-web-architect/index.html`](../../../services/ai-web-architect/index.html) (`data-nav-depth="2"`, derived `SR-2` SHA-256 CSP, interim `og-01-main.png?v=2`, three `0px` Web Architecture storyboard scenes, `ico-web` Hero card + `4 Levels / 100% Parity / 100% Yours` KPIs, transparent 1-hour live scoping & commercial boundary disclosures, Proof cards grounding `jdsaire.com` as sole live web specimen alongside simulated lab builds, and JSON-LD `@graph` with `Person`, `WebSite`, `BreadcrumbList`, `Service`, `WebPage`, and 5-question `FAQPage`).
   - Publish `146` bilingual EN/ES (`usted`) keys in [`../../../services/ai-web-architect/i18n/web-architect.en.json`](../../../services/ai-web-architect/i18n/web-architect.en.json) and [`../../../services/ai-web-architect/i18n/web-architect.es.json`](../../../services/ai-web-architect/i18n/web-architect.es.json) (`1,628` total keys across `16` dictionary pairs).
   - Register `/services/ai-web-architect/` in [`../../../sitemap.xml`](../../../sitemap.xml) and mark item 03 (`services/ai-web-architect/`) active with `aria-current="page"` on its own navigation surface.

2. **Deferred to Follow-On Integration Release (`v1.8.3` / Issue `#100`)**
   - Global navigation `#servicesMenu` / `#overlayServicesMenu` links on the 11 pre-existing canonical routes, Footer `Services` column, legal `terms_body` scope copy, Main `#services` card targets (`#100`), and dedicated `og-11..13-service-*.png` imagery stay unchanged for parallel merge safety.

3. **Tooling & Regression CI**
   - Register `svc-web` across [`../../../tools/parity.py`](../../../tools/parity.py), [`../../../tools/order.py`](../../../tools/order.py), [`../../../tools/orphans.py`](../../../tools/orphans.py), [`../../../tools/imagery.py`](../../../tools/imagery.py), [`../../../tools/regress.mjs`](../../../tools/regress.mjs) (`48`-cell matrix, interactive funnel & proof-dot assertions, JSON-LD `FAQPage` 1:1 DOM sync, `prefers-reduced-motion`, and Hero `CTA-D` -> `/contact/?service=web-architect` click-through), and [`../../../DICTIONARIES.md`](../../../DICTIONARIES.md).
