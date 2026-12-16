# AI Educator: Brand to Code Courses (`/services/ai-educator/`)

Academic and non-MBA executive program service track re-using the zero-radius Services conversion chassis (`assets/css/pages/services/service.css`, `assets/js/pages/services/main.js`, `assets/js/pages/services/funnel.js`).

## Contents

| File | Role |
|---|---|
| [index.html](index.html) | Bilingual Services track `02` (`data-nav-depth="2"`, `SR-2` SHA-256 CSP, 6-node JSON-LD `Service` + `FAQPage`, 6 conversion sections, `>=1024px` right-side disclosure panel, zero Act 01 cue banner). |
| [i18n/educator.en.json](i18n/educator.en.json) | `143` English keys ordered 1:1 with DOM order and `FAQPage` schema (`<=42c` section headlines + `data-i18n-html` disclosure `<strong>` leads). |
| [i18n/educator.es.json](i18n/educator.es.json) | `143` formal Spanish (`usted`, zero `"Docente en IA"`) keys passing `designops-copy-es` `--track educator`. |

## Key Invariants

- **Conversion Funnel:** `#edu-hero` (`BRAND TO CODE / IN CLASS.` | `DE MARCA A CÓDIGO / EN EL AULA.`), sticky `nav[data-srv-funnel]`, `#edu-pain` (direct lede -> 3-scene dark-editorial vector storyboard with zero pre-storyboard cue banner), `#edu-model` (4-pillar Brand-to-Code + Growth/GEO curriculum relay), `#edu-proof` (`1,200+` ESAN/EMCH students, `29` UTEC UX teams, `3.88/4` Lima Airport Agile workshops, `4` classroom-ready builds), `5` `⊕` disclosures opening inline on `<=1023px` and in Brief 03 Act 01's right `#srvPanel` on `>=1024px`, `#edu-faq` (5 collapsed academic committee `<details>` covering co-created Brand-to-Code courses and existing-syllabus fit), and `#edu-cta` routing focal CTAs (`Explore course fit` / `Evaluar encaje académico`) to `../../contact/?service=educator`.
- **Honesty & Positioning:** Formal `usted` in Spanish, zero `"professor"` / `"profesor"` or `"Docente en IA"` labels, `<=42`-char GEO section headings (`<=2` lines on desktop), non-MBA scope explicitly stated, customizable offerings never framed as launched curricula. Global nav/Main/Contact sync (`assets/i18n/*`, `i18n/main.*`, `contact/i18n/*`) stays deferred to PR 4 (`#100`) to preserve clean parallel merge.
