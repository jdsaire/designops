# assets/

Everything more than one page uses: styles, scripts, the site-wide dictionaries, images, fonts and the CV files. A page's own copy lives with the page (`about/i18n/`, `work/<brief>/i18n/`, and `i18n/` for Main); this folder holds what is shared.

| File | Who it's for |
|---|---|
| [`css/`](css/) | Anyone changing how a page looks: base tokens, shared components, per-page styles. See [`css/README.md`](css/README.md) |
| [`js/`](js/) | Anyone changing behaviour: the core engines, Main's entry, per-page scripts. See [`js/README.md`](js/README.md) |
| [`i18n/`](i18n/) | Anyone changing the copy every page shares: the site chrome (`en.json`, `es.json`) and, in `briefs/`, the layer the four briefs share |
| [`img/`](img/README.md) | Anyone replacing an image: logos, badges, the portrait, and Main's work and capability images with their manifest |
| [`media/`](media/README.md) | Web-optimized preview video loops paired with card posters (`work-01-sports.mp4`) |
| [`audio/`](audio/README.md) | Self-hosted bilingual (~1:33–1:51) MP3 Deep Dive audio summaries for Work Briefs `01–04` (`#106`, `#134`, `#135`) |
| [`fonts/archivo/`](fonts/archivo/README.md) | Anyone checking the typeface: the self-hosted Archivo files and their licence |
| [`docs/`](docs/README.md) | The CV the Résumé page shows, and anyone updating it |
| [`vendor/pdfjs/`](vendor/pdfjs/README.md) | Anyone updating the third-party PDF.js files the Résumé page uses on phones and tablets, with their license |
| [`version.json`](version.json) | Live release SemVer manifest read post-load by [`js/core/i18n.js`](js/core/i18n.js) (`cache: 'no-store'`) and polled by `tools/release.py --verify-live` so stale browser HTML caches refresh once automatically after a deploy |

Looking for the project's plans and reports instead? They are in [`../docs/`](../docs/README.md), which the site does not load.
