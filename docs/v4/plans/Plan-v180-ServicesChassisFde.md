# Plan · v1.8.0 · Shared Services Funnel Chassis & Forward Deployed Engineer (`/services/forward-deployed-engineer/`)

**Target SemVer:** `v1.8.0` · **Branch:** `feat/v180-services-chassis-fde` (from `main` @ `fac27c3`) · **Issues:** Partial #97

## Scope

1. **Shared Interactive Services Conversion Chassis**
   - [`../../../assets/css/pages/services/service.css`](../../../assets/css/pages/services/service.css): reusable six-section conversion funnel stylesheet unified on crisp `0px` architectural `1px`-hairline frames (`HERO-3` rail + role card + 3-KPI hero strip, sticky funnel bar with mobile native picker + pinned `CTA-D`, trimmed 3-scene storyboard stage with `0px` vector scenes and plug-and-play `SR-5` slot, inherited Work Brief 03 Act 01 `.relay--solo` 4-stage interactive track + Deliverable -> Gate bar, Brief 03 `.srv-dcell` Quant+Quali proof grid & `<768px` swipe reel with dots, minimal `⊕` progressive disclosures, credential pills + mid-funnel CTA bridge, collapsed topic-tagged `<details>` FAQs, and framed conversion climax card; `9999px` kept strictly for `CTA-D` capsules & status/topic pills).
   - [`../../../assets/js/pages/services/main.js`](../../../assets/js/pages/services/main.js) & [`../../../assets/js/pages/services/funnel.js`](../../../assets/js/pages/services/funnel.js): track-agnostic interactive controller shared across upcoming Services pages (`data-srv-funnel`, `data-srv-story`, `data-srv-relay` with click/hover/keyboard, and `data-srv-proof-reel`).

2. **Dedicated Page · `01 · Forward Deployed Engineer` (`/services/forward-deployed-engineer/`)**
   - Publish [`../../../services/forward-deployed-engineer/index.html`](../../../services/forward-deployed-engineer/index.html) (`data-nav-depth="2"`, derived `SR-2` SHA-256 CSP, interim `og-01-main.png?v=2`, JSON-LD `@graph` with `Person`, `WebSite`, `BreadcrumbList`, `Service`, `WebPage`, and 5-question `FAQPage`).
   - Publish `146` bilingual EN/ES (`usted`) keys in [`../../../services/forward-deployed-engineer/i18n/fde.en.json`](../../../services/forward-deployed-engineer/i18n/fde.en.json) and [`../../../services/forward-deployed-engineer/i18n/fde.es.json`](../../../services/forward-deployed-engineer/i18n/fde.es.json) (`1,482` total keys across `15` dictionary pairs).
   - Register `/services/forward-deployed-engineer/` in [`../../../sitemap.xml`](../../../sitemap.xml) and mark item 01 (`services/forward-deployed-engineer/`) active with `aria-current="page"` on its own navigation surface.

3. **Deferred to Follow-On Integration Release (`v1.8.3` / Issue `#100`)**
   - Global navigation `#servicesMenu` / `#overlayServicesMenu` links on the 10 pre-existing pages remain routed to `/contact/?service=...` until all three Services detail pages exist.
   - Footer `Services` map column, legal `terms_body` scope copy, Main `#services` card CTAs (`#100`), and dedicated `og-11..13-service-*.png` cards remain held for the final wiring release.

4. **Tooling, Regression CI & Release Hygiene**
   - Register `svc-fde` across [`../../../tools/parity.py`](../../../tools/parity.py), [`../../../tools/order.py`](../../../tools/order.py), [`../../../tools/orphans.py`](../../../tools/orphans.py), [`../../../tools/imagery.py`](../../../tools/imagery.py), and [`../../../tools/regress.mjs`](../../../tools/regress.mjs) (`44`-cell matrix, interactive funnel assertions, `v1.8.0` asset cache-bust parity across 11 canonical pages, JSON-LD `FAQPage` 1:1 DOM sync, `prefers-reduced-motion`, and Hero `CTA-D` -> `/contact/?service=fde` click-through).
