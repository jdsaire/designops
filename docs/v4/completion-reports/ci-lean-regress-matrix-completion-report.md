# Completion report · Lean `48`-Cell Regression Matrix & PR CI (`ci/lean-regress-matrix`)

**Branch:** `ci/lean-regress-matrix` · **Author:** jdsaire · **Base:** `origin/main` · **Merge:** manual (pending review) · **Plan:** [`Plan-ci-LeanRegressMatrix.md`](../plans/Plan-ci-LeanRegressMatrix.md)

## What changed

- **Parallel unified-pool matrix ([`tools/regress.mjs`](../../../tools/regress.mjs)):** Replaced sequential `waitUntil: 'networkidle'` navigations with deterministic `waitUntil: 'load'` + `i18n:changed` / `data-lang` + `document.fonts.ready` readiness inside a `concurrency=4` worker pool covering all `48` cells (`12` canonical routes × `4` modes) and post-matrix checks, distributed heavy multi-click interactive widget drills across representative desktop/mobile modes without dropping any static layout, CSP, SEO/OG, JSON-LD, touch-target, or `SR-6`/`SR-7` assertion, and added `--fast` (`24` cross-axis cells), `--routes <csv>`, and `--concurrency <n>` CLI flags.
- **Dynamic source-of-truth & false-positive fixes ([`tools/regress.mjs`](../../../tools/regress.mjs)):** Derived bilingual chrome/head expectations directly from [`assets/i18n/`](../../../assets/i18n/en.json), [`i18n/`](../../../i18n/main.en.json), and [`services/*/i18n/`](../../../services/forward-deployed-engineer/i18n/fde.en.json) JSON files plus structural menu/footer counts from [`index.html`](../../../index.html); validated semver `?v=X.Y.Z >= .footer__version` cache-bust parity (supporting targeted hotfixes such as `home-layout.css?v=1.8.2`); and ignored browser-internal `chrome-extension://` PDF viewer aborts on `/resume/`, `net::ERR_ABORTED` HTTP `206 Range` stream cancellations on `.mp4`/`.pdf` assets, and close-time aborts while preserving strict `HTTP >= 400` checks.
- **Lean PR CI ([`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)):** Added PR `concurrency` cancelation, `/tmp/pw-ci` caching (`actions/cache@v4`), a docs-only (`*.md`, `docs/**`) fast-path that runs the `6` Python checks and skips Chromium, `--screenshots failures` default on PR runs, and conditional artifact upload (`failure() || workflow_dispatch`).
- **Zero live site runtime edits:** Zero HTML, CSS, client JS, or i18n JSON files and zero [`.github/workflows/static.yml`](../../../.github/workflows/static.yml) deployment steps were modified.

## Checks & Measured Benchmarks (`[M]`)

- **Syntax check (`node --check tools/regress.mjs`):** passed cleanly.
- **Full `48`-cell matrix (`--screenshots failures`):** `48/48` passed, `0` failures in **`21,984 ms` (`22.0s`)** (down from `69s–83s` sequential baseline on `ubuntu-latest`).
- **Full `48`-cell matrix (`--screenshots modals`):** `48/48` passed, `0` failures in **`23,328 ms` (`23.3s`)** (`21` modal, navbar, and Design System proof PNGs generated).
- **Fast cross-axis mode (`--fast --screenshots none`):** `24/24` passed, `0` failures in **`10,066 ms` (`10.1s`)**.
- **Targeted route smoke (`--routes /,/resume/ --screenshots none`):** `8/8` passed, `0` failures in **`5,179 ms` (`5.2s`)**.
- **Python static-integrity & authorship gates:** `tools/authorship.py --range origin/main..HEAD`, `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, `tools/order.py --strict`, and `tools/imagery.py` verified at tip with `failures: 0` (`out of place: 0`).

## Dictionaries & Read Time ([SR-3](../STANDING-RULES.md#sr-3--a-briefs-read-time-is-measured-never-estimated))

Zero dictionary keys (`1,624` per language unchanged) or page/brief HTML copy modified; `SR-3` values remain accurate.

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`tools/README.md`](../../../tools/README.md): Updated [`regress.mjs`](../../../tools/regress.mjs) and CI workflow documentation for parallel `48`-cell verification, dynamic baseline parity, CLI flags, docs-only fast-path, and failure/dispatch artifact policy.
- [`README.md`](../../../README.md): Synced `v1.8.1` release badge, `1,624` key counts, `194` Markdown file count, Step 4 local verification commands, and `Latest Changes` table (`#110` promoted).
- [`CHANGELOG.md`](../../../CHANGELOG.md): Closed `#110` release row (`16 Dec 2026`) and appended the `ci/lean-regress-matrix` entry.
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-ci-LeanRegressMatrix.md`](../plans/Plan-ci-LeanRegressMatrix.md), and this completion report.
