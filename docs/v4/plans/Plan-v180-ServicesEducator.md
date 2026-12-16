# Plan v1.8.0 · Services Track 02 (`/services/ai-educator/`, Partial #97)

- **Branch:** `feat/v180-services-educator` (from `main` @ `ac4d4f9`)
- **Related Issue:** Partial #97
- **Outcome:** Dedicated bilingual university & executive education track at [services/ai-educator/index.html](../../../services/ai-educator/index.html) plus a unified shared Services Chassis standard (`<=42c` desktop/mobile H2s, zero Act 01 cue banners, and Brief 03 Act 01 `>=1024px` right-side `#srvPanel` disclosures) rolled out across both live tracks (`/services/ai-educator/` and `/services/forward-deployed-engineer/`) while keeping pre-existing non-Services pages and `?v=1.8.0` chrome untouched.

## Architecture & Content Locks

1. **Shared Chassis Standard:** Upgrades `assets/css/pages/services/service.css` and `assets/js/pages/services/funnel.js` across both `/services/ai-educator/` and `/services/forward-deployed-engineer/`: removes `.srv-recruiter-cue`, widens `.srv-section .section__headline` to `26ch` for strict `<=2`-line desktop H2s, and upgrades `main details.srv-reveal` disclosures (`data-i18n-html` with bold `<strong>` leads) to render inline on `<=1023px` and in Brief 03 Act 01's non-blocking right drawer `#srvPanel` (`>=1024px`, `min(430px, 36vw)`, `✕`, `Escape`, and non-interactive outside-click dismissal).
2. **Conversion Structure (`#edu-*`):** Six conversion sections (`#edu-hero` displaying `BRAND TO CODE / IN CLASS.` and formal `usted` ES `DE MARCA A CÓDIGO / EN EL AULA.`, sticky funnel bar `nav[data-srv-funnel]`, `#edu-pain` 3-scene dark-editorial `rx="0"` vector storyboard, `#edu-model` 4-stage interactive `.relay.relay--solo.srv-relay` Brand-to-Code + Marketing/Growth/GEO rail, `#edu-proof` `.srv-dcell` 4-card proof reel `1,200+` / `29 Teams` / `3.88 / 4` / `4 Live Builds`, `#edu-faq` 5 collapsed `<details>` academic committee FAQs synced 1:1 with `FAQPage` JSON-LD, and `#edu-cta` routing focal CTAs `Explore course fit` / `Evaluar encaje académico` to `../../contact/?service=educator`).
3. **Positioning, Two-Path Flexibility & Queues:** Enforces formal `usted` and first-person `yo` across `143` ES keys (and `143` FDE keys) passing `designops-copy-es`, retires `"Docente en IA"` on-page in favor of `"Cursos de IA: Marca a Código"`, frames co-created flagship courses alongside stepping into/upgrading existing syllabi, excludes MBA cohorts from adult modules, documents PR #109 (`services/ai-web-architect/`) to inherit `#srvPanel` on rebase and complete cue/heading sync next, and queues PR 4 (`#100`) to align global nav (`assets/i18n/es.json`), Main `#services` (`i18n/main.{en,es}.json`), Contact (`contact/i18n/contact.es.json`), and positioning docs.

## Execution Checklist

- [x] Author 143-key EN and ES dictionaries across both Educator and FDE ordered 1:1 with DOM order via [tools/order.py](../../../tools/order.py).
- [x] Upgrade [service.css](../../../assets/css/pages/services/service.css) and [funnel.js](../../../assets/js/pages/services/funnel.js) with Brief 03 Act 01 `#srvPanel` mechanics, `26ch` H2 measure, and `.srv-recruiter-cue` removal.
- [x] Author [services/ai-educator/index.html](../../../services/ai-educator/index.html) and update [services/forward-deployed-engineer/index.html](../../../services/forward-deployed-engineer/index.html) with verified `SR-2` SHA-256 CSP hashes and `Service` + `FAQPage` schema.
- [x] Register `svc-edu` across [tools/parity.py](../../../tools/parity.py), [tools/order.py](../../../tools/order.py), [tools/imagery.py](../../../tools/imagery.py), [sitemap.xml](../../../sitemap.xml), and [tools/regress.mjs](../../../tools/regress.mjs).
- [x] Verify static checks, ES linter, and `48`-cell multi-viewport Playwright matrix (including `<=2`-line desktop H2s, `0` cue banners, and `#srvPanel` checks).
- [x] Complete [completion report](../completion-reports/v180-services-educator-completion-report.md) and update root/folder docs (`SR-4`).
