# es/

Static Spanish mirrors of the twelve canonical pages on [jdsaire.com](https://jdsaire.com/), served directly from `/es/` so search engines and browsers receive pre-rendered Spanish HTML, `<title>`, `<meta>`, Open Graph (`es_ES`), and JSON-LD `@graph` markup from the first byte with zero layout shift.

Every HTML file under `es/` is generated deterministically from its paired English template and the existing [`*.es.json`](../DICTIONARIES.md) dictionaries by [`../tools/locale_es.py`](../tools/locale_es.py) without duplicating CSS, JavaScript, fonts, media, PDFs, or dictionaries:

| Route | English Canonical (`hreflang="en"`, `x-default`) | Spanish Mirror (`hreflang="es"`) |
|---|---|---|
| Home | [`index.html`](../index.html) | [`es/index.html`](index.html) |
| History | [`history/index.html`](../history/index.html) | [`es/history/index.html`](history/index.html) |
| Résumé | [`resume/index.html`](../resume/index.html) | [`es/resume/index.html`](resume/index.html) |
| Contact | [`contact/index.html`](../contact/index.html) | [`es/contact/index.html`](contact/index.html) |
| Feedback | [`feedback/index.html`](../feedback/index.html) | [`es/feedback/index.html`](feedback/index.html) |
| Design System | [`design-system/index.html`](../design-system/index.html) | [`es/design-system/index.html`](design-system/index.html) |
| Brief 01 · AccreditaPass | [`work/accreditapass/index.html`](../work/accreditapass/index.html) | [`es/work/accreditapass/index.html`](work/accreditapass/index.html) |
| Brief 02 · Trust & Verify | [`work/trust-verify-brief/index.html`](../work/trust-verify-brief/index.html) | [`es/work/trust-verify-brief/index.html`](work/trust-verify-brief/index.html) |
| Brief 03 · TUUA Transfer | [`work/airport/index.html`](../work/airport/index.html) | [`es/work/airport/index.html`](work/airport/index.html) |
| Brief 04 · Portfolio | [`work/portfolio-evolution/index.html`](../work/portfolio-evolution/index.html) | [`es/work/portfolio-evolution/index.html`](work/portfolio-evolution/index.html) |
| Service 01 · Forward Deployed Engineer | [`services/forward-deployed-engineer/index.html`](../services/forward-deployed-engineer/index.html) | [`es/services/forward-deployed-engineer/index.html`](services/forward-deployed-engineer/index.html) |
| Service 02 · AI Educator | [`services/ai-educator/index.html`](../services/ai-educator/index.html) | [`es/services/ai-educator/index.html`](services/ai-educator/index.html) |

## Regenerate and verify

Never hand-edit `es/**/index.html`. Update the source English HTML or `*.es.json` dictionaries, then run:

```sh
python3 tools/locale_es.py --write
python3 tools/locale_es.py --check
```

`--check` fails CI if any Spanish mirror drifts from its source template/dictionaries or if any inline `<script>` / `<style>` SHA-256 hash (`SR-2`) falls out of sync. Retired `noindex` redirect stubs (`about/`, `report/`, and the three legacy `work/*/` stubs) remain English-only at the root.
