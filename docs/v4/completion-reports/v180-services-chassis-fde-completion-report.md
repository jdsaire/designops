# Completion report · v1.8.0 · Shared Services Funnel Chassis & Forward Deployed Engineer

**Branch:** `feat/v180-services-chassis-fde` (from `main` @ `fac27c3`) · **Author:** jdsaire · **Pull request:** [#107](https://github.com/jdsaire/designops/pull/107) · **Merge:** manual (pending review) · **Plan:** [`Plan-v180-ServicesChassisFde.md`](../plans/Plan-v180-ServicesChassisFde.md)

## What Shipped

- **Shared Interactive Services Conversion Chassis (`v1.8.0`)**
  - [`../../../assets/css/pages/services/service.css`](../../../assets/css/pages/services/service.css): reusable six-section conversion funnel stylesheet unified on crisp `0px` architectural `1px`-hairline frames (`9999px` kept strictly for `CTA-D` capsules & status/topic pills), clean `HERO-3` `3px` purple rail + Role Card + 3 clickable hero KPI cards, sticky conversion funnel bar (desktop scrollspy + mobile native picker + pinned focal `CTA-D`), trimmed 3-scene storytelling storyboard with `0px` dark-editorial SVG frames and plug-and-play `SR-5` WebP slot, inherited Work Brief 03 Act 01 `.relay--solo` 4-stage interactive track + Deliverable -> Gate bar, Brief 03 `.srv-dcell` Quant+Quali `2×2` / `<768px` swipe reel + dots, minimal `⊕` reveals, credential pills + mid-funnel CTA bridge, collapsed topic-tagged FAQs, framed conversion climax card, and reduced-motion guards.
  - [`../../../assets/js/pages/services/main.js`](../../../assets/js/pages/services/main.js) & [`../../../assets/js/pages/services/funnel.js`](../../../assets/js/pages/services/funnel.js): track-agnostic ES module funnel runtime wiring `nav[data-srv-funnel]`, `[data-srv-story]`, `[data-srv-relay]` (click/hover/keyboard), and `[data-srv-proof-reel]` swipe dots.
- **Flagship Track 01 · `/services/forward-deployed-engineer/` (`#97`)**
  - [`../../../services/forward-deployed-engineer/index.html`](../../../services/forward-deployed-engineer/index.html) and bilingual [`fde.en.json`](../../../services/forward-deployed-engineer/i18n/fde.en.json) / [`fde.es.json`](../../../services/forward-deployed-engineer/i18n/fde.es.json) (`146` EN/ES `usted` keys, with `fde.es.json` transcreated in the formal Spanish editorial style of Work Briefs 03 and 04; `1,482` total keys across `15` dictionary pairs, `<= 60`-char title, `<= 160`-char descriptions, byte-identical `SR-2` SHA-256 CSP, JSON-LD `Person` / `WebSite` / `BreadcrumbList` / `Service` / `WebPage` / 5-item `FAQPage` synced 1:1 with collapsed DOM FAQs, interim `og-01-main.png?v=2`, and `CTA-D` funnel links to `/contact/?service=fde`).
  - Added `https://jdsaire.com/services/forward-deployed-engineer/` to [`../../../sitemap.xml`](../../../sitemap.xml) and bumped asset cache-bust queries + `.footer__version` (`v1.7.2` -> `v1.8.0`) across all `11` canonical HTML pages.
- **Held Intentionally for Integration Release (`#100`)**
  - Global dropdown links on the 10 pre-existing pages, footer `Services` column, legal `terms_body` scope copy, Main `#services` card targets, and dedicated `og-11..13-service-*.png` imagery stay unchanged in this PR.

## Verification Status

Static parity (`parity.py`, `order.py --strict`, `orphans.py`, `links.py`, `imagery.py`), derived `SR-2` inline script hash verification, `authorship.py`, and the `44`-cell headless Chromium regression suite (`tools/regress.mjs --screenshots all`) are executed on this branch prior to draft PR review.
