# assets/img/

The site's shared images. Each subfolder holds one kind; the files are images only, so the table says where each kind appears.

| File | Who it's for |
|---|---|
| [`logos/`](logos/) | The institution logos in Main's ticker and About, plus the GitHub and Figma marks |
| [`badges/`](badges/) | The credential badges on History (WebP, 160 px square or trimmed frame, including `microsoft-fullstack.webp` added in v1.9.0) |
| [`bridge-positioning/`](bridge-positioning/) | The portrait on Main, in three sizes and two formats |
| [`work/`](work/) | Main's work-card posters (`work-0N-*-{480,800}.webp`, raster, from `main-batch-2`) and the briefs' Keep exploring `3:2` editorial carousel pairs (`more-0{1..4}-*-{480,800}.webp`, added in `v1.11.0`, retiring the four legacy `*.svg` placeholders) |
| [`services/`](services/) | Main's service card posters (`srv-0N-*-{480,800}.webp`, raster, refreshed in `main-batch-3`, `v1.8.6`) |
| [`history/`](history/) | History manifesto & legacy carousel photography (`hist-{lab,pre}-0N-*-{480,800}.webp`, `3:2` WebP, added in `v1.9.0`, replacing legacy `history/img/*.svg`) |
| `briefs/` | Reserved for Work Briefs Act `03` `3:2` editorial WebP pairs (`<slug>/*-{480,800}.webp`, governed by `SR-5` in `tools/imagery.py`; populated in PRs `#77`–`#80`) |
| [`secondary/`](secondary/) | Main's desktop secondary section editorial visuals (`sec-{history,designsystem}-800.webp`, WebP, refreshed in `v1.8.6`) |
| [`imagery-manifest.json`](imagery-manifest.json) | Every raster image in `work/`, `services/`, `history/`, and `briefs/`: its round, budget, alt key, and status |
| [`og/`](og/) | The `12` link-preview cards declared as `og:image` and `twitter:image` (`og-01-main.png` through `og-12-service-educator.png`, `?v=2`). All `12` cards ship at `1200 × 630` lossless RGB PNG strictly under `180 KB` (`94–122 KB`) in the electric-purple AI Lab style for WhatsApp, LinkedIn, Slack, and X (`og-01-main.png` shipped in `v1.5.3`; `og-02-history.png` through `og-12-service-educator.png` rolled out in `v1.8.2`, retiring `og-02-about.png`; `og-13-service-web-architect.png` queued with PR `#109`). Approved as rendered and shipped byte for byte; never re-encoded or edited without a new approval |
| [`bridge1_onboarding.svg`](bridge1_onboarding.svg) | The bridge artwork that `resume-portrait.webp` is rendered from; no page shows it directly |
| [`resume-portrait.webp`](resume-portrait.webp) | Résumé's bridge portrait: `bridge1_onboarding.svg` rendered at its own 1068 × 1600 with transparency, WebP q80 (v1.1.1) |
| [`ai-lab-favicon.svg`](ai-lab-favicon.svg), [`ai-lab-mark.svg`](ai-lab-mark.svg) | Sharp purple-gradient AI Lab tile favicon (used by `<link rel="icon">` on all 12 pages and source for root [`favicon.ico`](../../favicon.ico)) and standalone faceted purple prism beaker mark (inline across navbar lockups and Contact/Feedback confirmation modals); retired `jd-monogram-{dark,light}.svg` in v1.5.2 |

A brief's own captures live in its `work/<brief>/img/` folder and obey per-file byte and dimension budgets (`<= 120 KiB` raster with stripped EXIF and exact `width`/`height` match, `<= 12 KiB` SVG), while initial non-lazy brief assets obey critical load caps (`<= 160 KiB` non-lazy images, `<= 360 KiB` non-lazy HTML-referenced assets), verified alongside `SR-5` by [`../../tools/imagery.py`](../../tools/imagery.py).

## Raster images

A raster image in `work/`, `services/`, `history/`, or `briefs/` is listed in [`imagery-manifest.json`](imagery-manifest.json) with its round, budget and label key. It's made with AI, art-directed and chosen by Juan Diego, and every page that shows it carries the label (`ui_ai_imagery_note`) in that section. It's never re-encoded, swapped for an SVG or replaced without a new round and a manifest update. [`../../tools/imagery.py`](../../tools/imagery.py) checks all of this.
