# Completion Report — `v1.12.0` Hero System Standardization (`#122`)

- **Branch:** `feat/v1120-hero-standardization`
- **Issue:** `Closes #122`
- **Spec:** [`../organisms/hero-system.spec.md`](../organisms/hero-system.spec.md)
- **Baseline:** `origin/main` @ `3a0a459` (`v1.11.4`) → `v1.12.0`

## Delivered
- **Shared tokens & motion:** `assets/css/shared/page-hero.css` introduces `--hero-*` tokens, `.u-nowrap`, `.hero-rail-sub` (`3px` sharp `#A100FF` rail), `.pagehero--compact`, `.hero-media-bg`, and `jds-slab-wipe` (`scaleX(0→1)`, `0.5s` once, reduced-motion safe).
- **Main-only exceptions preserved:** `/` and `/en/` retain `2` slabs, `>768px` animated purple noun underlines, and looping diagonal `::after` sheen untouched.
- **History (`/history/`):** `#lab` gains `>=768px` static `sec-history-800.webp` scrim + tighter rhythm (`84svh` / `76svh`) + `1` slab (`EN VIVO.` / `GO LIVE.`). `#pre-lab` drops `#portalVideo`, poster, and `#portalPause`, keeping `1` slab (`MEDIDO.` / `MEASURED.`) on a clean dark-editorial surface.
- **Services (`FDE` & `AI Educator`):** disabled `slogan.js` auto-fit drift in `pages/services/main.js`, locked unified `--hero-svc-h1` `clamp()`, added `>=768px` `srv-01/02-800.webp` scrim layers, tightened `<768px` KPI/CTA rhythm (sticky `nav[data-idx]` now visible above `390×844` fold), and added NBSP in `EN / ES`. Draft PR `#109` left untouched.
- **Briefs `01–04`:** unified canonical block order, upgraded H1s to uppercase + `1` `#A100FF` italic slab with wipe (`data-i18n-html`), tightened spacing (`nav[data-idx]` visible on `1440×900` across all 4 briefs), and added `>=768px`-only `work-01..04-480.webp` atmospheric scrim backgrounds (`0` extra mobile bytes).
- **Design System (`/design-system/` hero only):** migrated to `.pagehero--compact` + `.hero-rail-sub` + `>=768px` `sec-designsystem-800.webp` scrim; body sections `01–06` untouched for `#89`.
- **Résumé (`/resume/`):** replaced `.bridge` sticker cutout and `r:8px` highlight bars with `.pagehero--resume` 2-col Profile Split (`bridge-positioning/portrait-{600,900,1200}` in `grayscale(1)`, sharp `0px` frame, `1` slab, `3px` rail, CV CTAs, portrait-above-copy on `<768px`).
- **Zero-collision handoff:** `/contact/`, `/feedback/`, legacy `.pagehero--contact`, and `.ah-sub .bridge__heading` left untouched for Track 1B (`#132`).

## Verification
- `python3 tools/locales.py --write` / `--check`: `failures: 0` (`12` root ES + `12` `/en/` + `12` `/es/` stubs)
- `python3 tools/parity.py`: `failures: 0`
- `python3 tools/order.py --strict`: `out of place: 0`
- `python3 tools/orphans.py`: `2046` keys, `orphans: 0`
- `python3 tools/links.py`: `0` broken
- `python3 tools/imagery.py`: `failures: 0`
- `node tools/regress.mjs --screenshots all`: **`48 / 48` passed, `0` failures**
- Visual screenshots inspected across Dark/Light, ES/EN, Desktop `1440×900` / Mobile `390×844` (including zero-regression check on `/contact/`).
