# en/

Static English mirrors of the twelve canonical Spanish root pages on [jdsaire.com](https://jdsaire.com/), served under `/en/` (`hreflang="en"`, `hreflang="x-default"`) with pre-rendered English HTML, `<title>`, `<meta>`, Open Graph (`en_US`), and JSON-LD `@graph` markup from the first byte.

Every HTML file under `en/` is generated deterministically from its paired Spanish root template and the [`*.en.json`](../DICTIONARIES.md) dictionaries by [`../tools/locales.py`](../tools/locales.py) without duplicating CSS, JavaScript, fonts, media, PDFs, or dictionaries:

| Route | Spanish Canonical (`hreflang="es"`) | English Mirror (`hreflang="en"`, `x-default`) |
|---|---|---|
| Home | [`index.html`](../index.html) | [`en/index.html`](index.html) |
| History | [`history/index.html`](../history/index.html) | [`en/history/index.html`](history/index.html) |
| Résumé | [`resume/index.html`](../resume/index.html) | [`en/resume/index.html`](resume/index.html) |
| Contact | [`contact/index.html`](../contact/index.html) | [`en/contact/index.html`](contact/index.html) |
| Feedback | [`feedback/index.html`](../feedback/index.html) | [`en/feedback/index.html`](feedback/index.html) |
| Design System | [`design-system/index.html`](../design-system/index.html) | [`en/design-system/index.html`](design-system/index.html) |
| Brief 01 · AccreditaPass | [`work/accreditapass/index.html`](../work/accreditapass/index.html) | [`en/work/accreditapass/index.html`](work/accreditapass/index.html) |
| Brief 02 · Trust & Verify | [`work/trust-verify-brief/index.html`](../work/trust-verify-brief/index.html) | [`en/work/trust-verify-brief/index.html`](work/trust-verify-brief/index.html) |
| Brief 03 · TUUA Transfer | [`work/airport/index.html`](../work/airport/index.html) | [`en/work/airport/index.html`](work/airport/index.html) |
| Brief 04 · Portfolio | [`work/portfolio-evolution/index.html`](../work/portfolio-evolution/index.html) | [`en/work/portfolio-evolution/index.html`](work/portfolio-evolution/index.html) |
| Service 01 · Forward Deployed Engineer | [`services/forward-deployed-engineer/index.html`](../services/forward-deployed-engineer/index.html) | [`en/services/forward-deployed-engineer/index.html`](services/forward-deployed-engineer/index.html) |
| Service 02 · AI Educator | [`services/ai-educator/index.html`](../services/ai-educator/index.html) | [`en/services/ai-educator/index.html`](services/ai-educator/index.html) |

## Regenerate and verify

Never hand-edit `en/**/index.html`. Update the source root HTML or `*.{en,es}.json` dictionaries, then run:

```sh
python3 tools/locales.py --write
python3 tools/locales.py --check
```

`--check` fails CI if any `/en/` page drifts from its source template/dictionaries or if any inline `<script>` / `<style>` SHA-256 hash (`SR-2`) falls out of sync.
