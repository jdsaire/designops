# Completion Report · Services/Secondary Thumbnails, Silent Hover Videos, Pause-Button Rule & Mobile Work Filter (`v1.8.6`)

- **Version:** `v1.8.6`
- **Branch:** `feat/v186-thumbnails-work-filter`
- **Plan:** [Plan-v186-ThumbnailsWorkFilter.md](../plans/Plan-v186-ThumbnailsWorkFilter.md)

## Delivered Scope

- **Curated Services & Secondary Thumbnails (`main-batch-3`):**
  - Replaced [`srv-01-fde`](../../../assets/img/services/srv-01-fde-800.webp) (`480w`: `31.8 KB`, `800w`: `66.4 KB`), [`srv-02-educator`](../../../assets/img/services/srv-02-educator-800.webp) (`480w`: `51.6 KB`, `800w`: `113.8 KB`), and [`srv-03-webarch`](../../../assets/img/services/srv-03-webarch-800.webp) (`480w`: `36.7 KB`, `800w`: `72.2 KB`) within `SR-5` `60 KB` / `120 KB` budgets and updated [`assets/img/imagery-manifest.json`](../../../assets/img/imagery-manifest.json).
  - Replaced [`sec-history-800.webp`](../../../assets/img/secondary/sec-history-800.webp) (`800×600`, `67.0 KB`) and [`sec-designsystem-800.webp`](../../../assets/img/secondary/sec-designsystem-800.webp) (`800×500`, `44.5 KB`).
- **Silent Hover Video Previews (`sec-history` & `srv-03-webarch`):**
  - Transcoded [`assets/media/sec-history.mp4`](../../../assets/media/sec-history.mp4) (`1280×720`, `24 fps`, `4.38 s`, `1.2 MB`) and [`assets/media/srv-03-webarch.mp4`](../../../assets/media/srv-03-webarch.mp4) (`720×1280`, `24 fps`, `5.00 s`, `1.6 MB`) in H.264 `yuv420p` `+faststart` with all audio tracks stripped (`-an`) and enforced `muted` / `volume = 0` in [`index.html`](../../../index.html) and [`assets/js/pages/home/work.js`](../../../assets/js/pages/home/work.js).
  - Positioned `44×44` Pause/Play button in `.work-masonry-card__foot` on `srv-03-webarch` and in the bottom-right corner of `.secondary-card__media` on `sec-history`.
- **Pause-Play Button Rule on Non-Hover Thumbnails:**
  - Removed `.card-pause-btn` and idle `.work-masonry-card--ambient` zoom from Work Card `04` (`Portfolio`) and Services Card `01` (`Forward Deployed Engineer`), and retired `card_motion_{pause,play}` keys.
- **Exclusive `<768px` Work Status Filter:**
  - Added `.work-filter` inside `#work` between `.work__header` and `.masonry-stagger`, visible only at `<768px` (`All` / `Completed` / `Coming soon` · `Todos` / `Finalizados` / `Próximamente`, label `"Estado de los casos"`, live `"{n} de {total}"` count).
  - Inherited [`history/index.html`](../../../history/index.html)'s native `<select>` + `[hidden]` + live count architecture styled with `SR-8`'s `3px` left `--color-brand-purple` rail, keeping `.work-dots` synced to visible cards and restoring all `6` cards on `>=768px`.
- **Documentation & Version Parity (`SR-4`):**
  - Synced PR `#115` and recorded `v1.8.6` across all `12` canonical HTML pages, [`DICTIONARIES.md`](../../../DICTIONARIES.md) (`104` Main keys, `1,690` total across `16` pairs), [`assets/media/README.md`](../../../assets/media/README.md), [`assets/img/README.md`](../../../assets/img/README.md), [`assets/js/pages/home/README.md`](../../../assets/js/pages/home/README.md), [`docs/parking-lot.md`](../../parking-lot.md), [`README.md`](../../../README.md), [`CHANGELOG.md`](../../../CHANGELOG.md), and [`tools/regress.mjs`](../../../tools/regress.mjs).

## Verification Notes

- Verified `0` audio streams (`b'soun' not in mp4`) and `+faststart` (`moov < mdat`) on both new MP4 files.
- Passed all `6` Python static gates (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`), Spanish copy check on new keys, and `node --check`.
- Passed the extended `48`-cell headless Chromium regression matrix (`tools/regress.mjs`) plus desktop hover/focus, mobile filter (`all` / `completed` / `coming-soon`), dot sync, and `prefers-reduced-motion: reduce` visual inspection.
