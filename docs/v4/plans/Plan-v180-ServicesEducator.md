# Plan v1.8.0 · Services Track 02 (`/services/ai-educator/`, Partial #97)

- **Branch:** `feat/v180-services-educator` (from `main` @ `ac4d4f9`)
- **Related Issue:** Partial #97
- **Outcome:** Dedicated bilingual university & executive education track at [services/ai-educator/index.html](../../../services/ai-educator/index.html) reusing the locked zero-radius Services chassis verbatim while keeping pre-existing site files and `?v=1.8.0` chrome untouched for safe parallel merge.

## Architecture & Content Locks

1. **Shared Chassis Reuse:** Reuses `assets/css/pages/services/service.css`, `assets/js/pages/services/main.js`, `assets/js/pages/services/funnel.js`, and `assets/css/shared/relay.css` verbatim with zero edits to shared styles or scripts.
2. **Conversion Structure (`#edu-*`):** Six conversion sections (`#edu-hero` displaying `BRAND TO CODE / IN CLASS.` and formal `usted` ES `DE MARCA A CÓDIGO / EN EL AULA.`, sticky funnel bar `nav[data-srv-funnel]`, `#edu-pain` 3-scene dark-editorial `rx="0"` vector storyboard, `#edu-model` 4-stage interactive `.relay.relay--solo.srv-relay` Brand-to-Code + Marketing/Growth/GEO rail, `#edu-proof` `.srv-dcell` 4-card proof reel `1,200+` / `29 Teams` / `3.88 / 4` / `4 Live Builds`, `#edu-faq` 5 collapsed `<details>` academic committee FAQs synced 1:1 with `FAQPage` JSON-LD, and `#edu-cta` routing focal CTAs `Explore course fit` / `Evaluar encaje académico` to `../../contact/?service=educator`).
3. **Positioning, Two-Path Flexibility & ES Transcreation Locks:** Enforces formal `usted` and first-person `yo` across `146` ES keys passing `designops-copy-es` `--track educator`, retires `"Docente en IA"` on-page in favor of `"Cursos de IA: Marca a Código"`, frames co-created flagship courses alongside stepping into/upgrading existing syllabi (UX Architecture, Product & Innovation, Marketing/GEO Foundations, or Agile Workflows), excludes MBA cohorts from adult modules, and queues PR 4 (`#100`) to align global nav (`assets/i18n/es.json`), Main `#services` (`i18n/main.{en,es}.json`), Contact (`contact/i18n/contact.es.json`), and positioning docs (`POSITIONING-v3_0` / `designops-copy-es`).

## Execution Checklist

- [x] Author 146-key EN and ES dictionaries ordered 1:1 with DOM order via [tools/order.py](../../../tools/order.py).
- [x] Author [services/ai-educator/index.html](../../../services/ai-educator/index.html) and [services/ai-educator/README.md](../../../services/ai-educator/README.md) with verified `SR-2` SHA-256 CSP hashes and `Service` + `FAQPage` schema.
- [x] Register `svc-edu` across [tools/parity.py](../../../tools/parity.py), [tools/order.py](../../../tools/order.py), [tools/imagery.py](../../../tools/imagery.py), [sitemap.xml](../../../sitemap.xml), and [tools/regress.mjs](../../../tools/regress.mjs).
- [x] Verify static checks, ES linter, and `48`-cell multi-viewport Playwright matrix.
- [x] Complete [completion report](../completion-reports/v180-services-educator-completion-report.md) and update root/folder docs (`SR-4`).
