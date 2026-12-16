# Plan v1.8.0 · Services Track 02 (`/services/ai-educator/`, Partial #97)

- **Branch:** `feat/v180-services-educator` (from `main` @ `ac4d4f9`)
- **Related Issue:** Partial #97
- **Outcome:** Dedicated bilingual university & executive education track at [services/ai-educator/index.html](../../../services/ai-educator/index.html) reusing the locked zero-radius Services chassis verbatim while keeping pre-existing site files and `?v=1.8.0` chrome untouched for safe parallel merge.

## Architecture & Content Locks

1. **Shared Chassis Reuse:** Reuses `assets/css/pages/services/service.css`, `assets/js/pages/services/main.js`, `assets/js/pages/services/funnel.js`, and `assets/css/shared/relay.css` verbatim with zero edits to shared styles or scripts.
2. **Conversion Structure (`#edu-*`):** Six conversion sections (`#edu-hero`, `#edu-pain`, `#edu-model`, `#edu-proof`, `#edu-faq`, `#edu-cta`), sticky funnel bar (`nav[data-srv-funnel]`), 3-scene dark-editorial `rx="0"` vector storyboard, 4-stage interactive `.relay.relay--solo.srv-relay` syllabus track, `.srv-dcell` 4-card proof reel (`1,200+` ESAN/EMCH students, `29 Teams` UTEC UX projects, `3.88 / 4` Lima Airport Agile workshops, `4 Live Builds`), 5 collapsed `<details>` academic committee FAQs synced 1:1 with `FAQPage` JSON-LD, and `CTA-D` routing to `../../contact/?service=educator`.
3. **Positioning & ES Transcreation Locks:** Enforces formal `usted` and first-person `yo` across `146` ES keys passing `designops-copy-es` `--track educator`, explicitly excludes MBA cohorts from adult modules, avoids academic rank claims (`professor` / `profesor`) and `TRAIN` / `entrenar` phrasing, frames course tracks strictly as customizable proposals, and keeps vendor-neutral coding-environment requirements.

## Execution Checklist

- [x] Author 146-key EN and ES dictionaries ordered 1:1 with DOM order via [tools/order.py](../../../tools/order.py).
- [x] Author [services/ai-educator/index.html](../../../services/ai-educator/index.html) and [services/ai-educator/README.md](../../../services/ai-educator/README.md) with verified `SR-2` SHA-256 CSP hashes and `Service` + `FAQPage` schema.
- [x] Register `svc-edu` across [tools/parity.py](../../../tools/parity.py), [tools/order.py](../../../tools/order.py), [tools/imagery.py](../../../tools/imagery.py), [sitemap.xml](../../../sitemap.xml), and [tools/regress.mjs](../../../tools/regress.mjs).
- [x] Verify static checks, ES linter, and `48`-cell multi-viewport Playwright matrix.
- [x] Complete [completion report](../completion-reports/v180-services-educator-completion-report.md) and update root/folder docs (`SR-4`).
