# services/forward-deployed-engineer/

Dedicated bilingual page served at `/services/forward-deployed-engineer/` (`01 · Companies`). Uses the shared Services chassis ([`../../assets/css/pages/services/service.css`](../../assets/css/pages/services/service.css) and [`../../assets/js/pages/services/main.js`](../../assets/js/pages/services/main.js)), enforces a page-derived `SR-2` Content Security Policy ([`../../docs/v4/STANDING-RULES.md`](../../docs/v4/STANDING-RULES.md)), and syncs five visible `<details>` FAQs character-for-character with its `FAQPage` JSON-LD graph.

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Markup, JSON-LD GEO graph, and `SR-2` CSP policy |
| [`i18n/fde.en.json`](i18n/fde.en.json), [`i18n/fde.es.json`](i18n/fde.es.json) | 91 EN and formal ES (`usted`) keys in strict DOM order |
