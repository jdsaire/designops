# tools/

The checks anyone can run on a fresh clone, from the repository root, with Python 3 and nothing to install. Each prints what it found and ends with one line to read: `failures: 0` means clean (`order.py` ends with `out of place: 0`). The pull-request template asks for the first two on every change.

| File | Who it's for |
|---|---|
| [`parity.py`](parity.py) | Anyone who changed a dictionary or a keyed element. `python3 tools/parity.py`: same keys in the same order in EN and ES, every key the markup uses exists, no page key shadows a shared one, and every markup fallback (including `data-i18n-content` on `<meta>`) equals its English value |
| [`links.py`](links.py) | Anyone who added, moved or renamed a file. `python3 tools/links.py`: every relative link in the repository's Markdown resolves |
| [`orphans.py`](orphans.py) | Anyone who removed markup or script. `python3 tools/orphans.py`: every dictionary key is still used somewhere |
| [`order.py`](order.py) | Anyone who added keys to a page. `python3 tools/order.py` reports how many keys sit out of page order (covering `data-i18n-content`); `--write <page>` reorders that page's pair, values untouched. A report, so it fails only with `--strict` |
| [`authorship.py`](authorship.py) | Anyone committing or opening a PR. `python3 tools/authorship.py --range origin/main..HEAD`: verifies sole-author identity (`Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`) and zero attribution leaks across commits and diffs |
| [`imagery.py`](imagery.py) | Anyone who added, moved or replaced a raster image. `python3 tools/imagery.py`: every raster under `assets/img/work` and `assets/img/services` is in [`../assets/img/imagery-manifest.json`](../assets/img/imagery-manifest.json), within its budget and width, and every page that shows one carries its label |
| [`regress.mjs`](regress.mjs) | Automated PR check and local smoke verifier. `node tools/regress.mjs`: serves the repository over local HTTP and runs the 40-cell Chromium matrix, single-line lockup and footer version (`v1.6.1`) assertions, `/about/` -> `/history/` redirect stub checks, desktop Briefs prism hover and `SR-7` seamless hairline/chip assertions, mobile overlay `.is-current`-only animation gating, Design System `#ds-brand`, `SR-6` single-word hero checks, `Typeface -> Weights -> Scale` order, and dual theme glyph checks, bilingual head metadata checks, favicon checks, Main `og:image` (`1200×630`, `<= 180 KB`) and Twitter card assertions, and animated modal assertions |

The dictionaries these tools read are listed in [`../DICTIONARIES.md`](../DICTIONARIES.md). Pull requests targeting `main` run the six Python checks and `regress.mjs` automatically via [`.github/workflows/ci.yml`](../.github/workflows/ci.yml), storing visual check artifacts ephemerally for 7 days.
