# services/forward-deployed-engineer/

Dedicated bilingual conversion funnel page served at `/services/forward-deployed-engineer/` (`01 · Companies`). Uses the shared Services chassis ([`../../assets/css/pages/services/service.css`](../../assets/css/pages/services/service.css), [`../../assets/js/pages/services/main.js`](../../assets/js/pages/services/main.js), and [`../../assets/js/pages/services/funnel.js`](../../assets/js/pages/services/funnel.js)), enforces a page-derived `SR-2` Content Security Policy ([`../../docs/v4/STANDING-RULES.md`](../../docs/v4/STANDING-RULES.md)), and syncs five collapsed `<details>` FAQs character-for-character with its `FAQPage` JSON-LD graph.

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Interactive 6-section conversion funnel markup, JSON-LD GEO graph, and `SR-2` CSP policy |
| [`i18n/fde.en.json`](i18n/fde.en.json), [`i18n/fde.es.json`](i18n/fde.es.json) | 146 EN and formal ES (`usted`) keys in strict DOM order |
