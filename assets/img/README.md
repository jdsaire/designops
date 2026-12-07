# assets/img/

The site's shared images. Each subfolder holds one kind; the files are images only, so the table says where each kind appears.

| File | Who it's for |
|---|---|
| [`logos/`](logos/) | The institution logos in Main's ticker and About, plus the GitHub and Figma marks |
| [`badges/`](badges/) | The credential badges on About (WebP, 72 px tall, twice their largest display size; v1.1.1) |
| [`bridge-positioning/`](bridge-positioning/) | The portrait on Main, in three sizes and two formats |
| [`work/`](work/) | Main's work-card posters (`work-0N-*-{480,800}.webp`, raster, from an image round) and the line art the briefs' Keep exploring slides use (`*.svg`) |
| [`services/`](services/) | Main's capability images (`cap-0N-*-{480,800}.webp`, raster, from an image round) |
| [`imagery-manifest.json`](imagery-manifest.json) | Every raster image above: its round, budget, label key and status |
| [`og/`](og/) | The link-preview card each page names as its `og:image` (`og-NN-<page>.png`, PNG at 1200 × 627, LinkedIn's size; v1.3.1, og-10 for the Design System page since v1.2.0). Approved as rendered and shipped byte for byte; never re-encoded or edited without a new approval |
| [`bridge1_onboarding.svg`](bridge1_onboarding.svg) | The bridge artwork that `resume-portrait.webp` is rendered from; no page shows it directly |
| [`resume-portrait.webp`](resume-portrait.webp) | Résumé's bridge portrait: `bridge1_onboarding.svg` rendered at its own 1068 × 1600 with transparency, WebP q80 (v1.1.1) |
| [`ai-lab-favicon.svg`](ai-lab-favicon.svg), [`ai-lab-mark.svg`](ai-lab-mark.svg) | Sharp purple-gradient AI Lab tile favicon (used by `<link rel="icon">` on all 10 pages and source for root [`favicon.ico`](../../favicon.ico)) and standalone faceted purple prism beaker mark (inline across navbar lockups and Contact/Feedback confirmation modals); retired `jd-monogram-{dark,light}.svg` in v1.5.2 |

A brief's own images live in its `work/<brief>/img/` folder.

## Raster images

A raster image in `work/` or `services/` is listed in [`imagery-manifest.json`](imagery-manifest.json) with its round, budget and label key. It's made with AI, art-directed and chosen by Juan Diego, and every page that shows it carries the label (`ui_ai_imagery_note`) in that section. It's never re-encoded, swapped for an SVG or replaced without a new round and a manifest update. [`../../tools/imagery.py`](../../tools/imagery.py) checks all of this.
