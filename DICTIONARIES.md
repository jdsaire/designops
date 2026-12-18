# Dictionaries

Every word the site shows comes from an English and a Spanish dictionary, one pair per scope. A page loads three levels and a lower level never repeats a key from a higher one: the **global** pair carries what every page shares (navigation, footer, menus); the **regional** pairs carry what the four briefs share; the **page** or **local** pair carries that page's own copy.

| Level | Serves | English | Spanish | Keys EN | Keys ES |
|---|---|---|---|---|---|
| Global | Every page: navigation and its menus, the footer with its sitemap and legal row, the four legal overlays with the privacy policy, the carousel buttons, the forms' consent line, the imagery caption, cross-brief card CTAs/alts, and the shared Contact and dashboard labels | [`assets/i18n/en.json`](assets/i18n/en.json) | [`assets/i18n/es.json`](assets/i18n/es.json) | 121 | 121 |
| Regional | The four briefs: shared interface labels | [`assets/i18n/briefs/briefs-ui.en.json`](assets/i18n/briefs/briefs-ui.en.json) | [`assets/i18n/briefs/briefs-ui.es.json`](assets/i18n/briefs/briefs-ui.es.json) | 32 | 32 |
| Regional | The four briefs: tags | [`assets/i18n/briefs/tags.en.json`](assets/i18n/briefs/tags.en.json) | [`assets/i18n/briefs/tags.es.json`](assets/i18n/briefs/tags.es.json) | 17 | 17 |
| Regional | The stakeholder network: Brief 03 (Act 02) and the Design System page | [`assets/i18n/briefs/net.en.json`](assets/i18n/briefs/net.en.json) | [`assets/i18n/briefs/net.es.json`](assets/i18n/briefs/net.es.json) | 64 | 64 |
| Page | Main | [`i18n/main.en.json`](i18n/main.en.json) | [`i18n/main.es.json`](i18n/main.es.json) | 104 | 104 |
| Page | History | [`history/i18n/history.en.json`](history/i18n/history.en.json) | [`history/i18n/history.es.json`](history/i18n/history.es.json) | 297 | 297 |
| Page | Résumé | [`resume/i18n/resume.en.json`](resume/i18n/resume.en.json) | [`resume/i18n/resume.es.json`](resume/i18n/resume.es.json) | 12 | 12 |
| Page | Contact | [`contact/i18n/contact.en.json`](contact/i18n/contact.en.json) | [`contact/i18n/contact.es.json`](contact/i18n/contact.es.json) | 31 | 31 |
| Page | Feedback | [`feedback/i18n/feedback.en.json`](feedback/i18n/feedback.en.json) | [`feedback/i18n/feedback.es.json`](feedback/i18n/feedback.es.json) | 40 | 40 |
| Page | Design System | [`design-system/i18n/design-system.en.json`](design-system/i18n/design-system.en.json) | [`design-system/i18n/design-system.es.json`](design-system/i18n/design-system.es.json) | 122 | 122 |
| Page | Service 01 · Forward Deployed Engineer | [`services/forward-deployed-engineer/i18n/fde.en.json`](services/forward-deployed-engineer/i18n/fde.en.json) | [`services/forward-deployed-engineer/i18n/fde.es.json`](services/forward-deployed-engineer/i18n/fde.es.json) | 143 | 143 |
| Page | Service 02 · AI Educator | [`services/ai-educator/i18n/educator.en.json`](services/ai-educator/i18n/educator.en.json) | [`services/ai-educator/i18n/educator.es.json`](services/ai-educator/i18n/educator.es.json) | 143 | 143 |
| Local | Brief 01 · AccreditaPass | [`work/accreditapass/i18n/accreditapass.en.json`](work/accreditapass/i18n/accreditapass.en.json) | [`work/accreditapass/i18n/accreditapass.es.json`](work/accreditapass/i18n/accreditapass.es.json) | 149 | 149 |
| Local | Brief 02 · Trust & Verify | [`work/trust-verify-brief/i18n/yape-trust-verify.en.json`](work/trust-verify-brief/i18n/yape-trust-verify.en.json) | [`work/trust-verify-brief/i18n/yape-trust-verify.es.json`](work/trust-verify-brief/i18n/yape-trust-verify.es.json) | 154 | 154 |
| Local | Brief 03 · TUUA Transfer | [`work/airport/i18n/airport.en.json`](work/airport/i18n/airport.en.json) | [`work/airport/i18n/airport.es.json`](work/airport/i18n/airport.es.json) | 189 | 189 |
| Local | Brief 04 · Portfolio | [`work/portfolio-evolution/i18n/designops.en.json`](work/portfolio-evolution/i18n/designops.en.json) | [`work/portfolio-evolution/i18n/designops.es.json`](work/portfolio-evolution/i18n/designops.es.json) | 234 | 234 |
| | **Total** | | | **1,852** | **1,852** |

Main, History, Résumé, Contact, the Feedback page and the Services pages load the global pair and their own; the Design System page loads the global pair, the network pair and its own; each brief loads the global pair, the two regional pairs (Brief 03 also the network pair) and its own. Within a pair the keys follow the order in which the page uses them, so a dictionary reads top to bottom like its page; `python3 tools/order.py --strict` reads 0 on every page: the seven from PR #42, Feedback (the report page) since PR #45, Résumé since PR #46, the Design System page since v1.2.0.

## Check them

```sh
python3 tools/parity.py
python3 tools/locales.py --check
```

It ends with `failures: 0` when both languages carry the same keys in the same order, every key the markup uses exists, and every markup fallback matches Spanish on root (`/`) pages and English on `/en/` mirrors. [`tools/locales.py`](tools/locales.py) compiles all `12` static [`en/`](en/README.md) pages (`en/**/index.html`) directly from the Spanish root templates and `*.en.json` pairs, plus the `12` [`es/`](es/README.md) redirect stubs, with `0` drift. The tools are described in [`tools/`](tools/README.md); the engine that loads the pairs at runtime is [`assets/js/core/i18n.js`](assets/js/core/i18n.js).

When a change adds, renames or retires a key, it updates the counts above in the same pull request (SR-4).
