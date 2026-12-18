# es/

Lightweight `noindex, follow` redirect stubs replacing the former `v1.10.0` `/es/` mirror routes after Spanish became the canonical root (`/` on [jdsaire.com](https://jdsaire.com/)) in `v1.10.1`. Each stub preserves existing external `/es/...` links (as well as any `?query` parameters and `#hash` fragments) and redirects straight to its canonical Spanish page at `/` while English mirrors live under [`../en/`](../en/README.md).

Every file under `es/` is generated deterministically by [`../tools/locales.py`](../tools/locales.py) with exact `SR-2` Content Security Policy SHA-256 hashes for both inline `<style>` and inline `<script>location.replace(...)`:

| Former `/es/` Stub | Canonical Spanish Target |
|---|---|
| [`es/index.html`](index.html) | [`index.html`](../index.html) |
| [`es/history/index.html`](history/index.html) | [`history/index.html`](../history/index.html) |
| [`es/resume/index.html`](resume/index.html) | [`resume/index.html`](../resume/index.html) |
| [`es/contact/index.html`](contact/index.html) | [`contact/index.html`](../contact/index.html) |
| [`es/feedback/index.html`](feedback/index.html) | [`feedback/index.html`](../feedback/index.html) |
| [`es/design-system/index.html`](design-system/index.html) | [`design-system/index.html`](../design-system/index.html) |
| [`es/work/accreditapass/index.html`](work/accreditapass/index.html) | [`work/accreditapass/index.html`](../work/accreditapass/index.html) |
| [`es/work/trust-verify-brief/index.html`](work/trust-verify-brief/index.html) | [`work/trust-verify-brief/index.html`](../work/trust-verify-brief/index.html) |
| [`es/work/airport/index.html`](work/airport/index.html) | [`work/airport/index.html`](../work/airport/index.html) |
| [`es/work/portfolio-evolution/index.html`](work/portfolio-evolution/index.html) | [`work/portfolio-evolution/index.html`](../work/portfolio-evolution/index.html) |
| [`es/services/forward-deployed-engineer/index.html`](services/forward-deployed-engineer/index.html) | [`services/forward-deployed-engineer/index.html`](../services/forward-deployed-engineer/index.html) |
| [`es/services/ai-educator/index.html`](services/ai-educator/index.html) | [`services/ai-educator/index.html`](../services/ai-educator/index.html) |

## Regenerate and verify

Never hand-edit `es/**/index.html`. Recompile and verify zero drift via:

```sh
python3 tools/locales.py --write
python3 tools/locales.py --check
```
