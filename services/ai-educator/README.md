# AI Educator: Brand to Code Courses (`/services/ai-educator/`)

Academic and non-MBA executive program service track re-using the zero-radius Services conversion chassis (`assets/css/pages/services/service.css`, `assets/js/pages/services/main.js`, `assets/js/pages/services/funnel.js`).

## Contents

| File | Role |
|---|---|
| [index.html](index.html) | Bilingual Services track `02` (`data-nav-depth="2"`, `SR-2` SHA-256 CSP, 6-node JSON-LD `Service` + `FAQPage`, 6 conversion sections). |
| [i18n/educator.en.json](i18n/educator.en.json) | `146` English keys ordered 1:1 with DOM order and `FAQPage` schema. |
| [i18n/educator.es.json](i18n/educator.es.json) | `146` formal Spanish (`usted`, zero `"Docente en IA"`) keys passing `designops-copy-es` `--track educator`. |

## Key Invariants

- **Conversion Funnel:** `#edu-hero` (`BRAND TO CODE / IN CLASS.` | `DE MARCA A CÓDIGO / EN EL AULA.`), sticky `nav[data-srv-funnel]`, `#edu-pain` (3-scene dark-editorial vector storyboard), `#edu-model` (4-pillar Brand-to-Code + Growth/GEO curriculum relay), `#edu-proof` (`1,200+` ESAN/EMCH students, `29` UTEC UX teams, `3.88/4` Lima Airport Agile workshops, `4` classroom-ready builds), `#edu-faq` (5 collapsed academic committee `<details>` covering co-created Brand-to-Code courses and existing-syllabus fit), and `#edu-cta` routing focal CTAs (`Explore course fit` / `Evaluar encaje académico`) to `../../contact/?service=educator`.
- **Honesty & Positioning:** Formal `usted` in Spanish, zero `"professor"` / `"profesor"` or `"Docente en IA"` labels, non-MBA scope explicitly stated, customizable offerings never framed as launched curricula. Global nav/Main/Contact sync (`assets/i18n/*`, `i18n/main.*`, `contact/i18n/*`) stays deferred to PR 4 (`#100`) to preserve clean parallel merge.
