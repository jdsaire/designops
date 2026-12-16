# Plan · Lean `48`-Cell Regression Matrix & PR CI (`ci/lean-regress-matrix`)

## Context

Following PR `#110` (`v1.8.1`), [`tools/regress.mjs`](../../../tools/regress.mjs) ran sequentially across `58` `networkidle` navigations (`69s–83s` in CI, `~2m` total per PR) and failed on `main` (`run 49858179824`) due to three non-regression triggers:
1. Browser-internal `chrome-extension://` PDF viewer `net::ERR_ABORTED` on `/resume/`.
2. Benign HTTP `206 Range` `net::ERR_ABORTED` stream cancellations on [`assets/media/work-01-sports.mp4`](../../../assets/media/work-01-sports.mp4) on `/` mobile.
3. Strict string equality between `?v=` asset query strings and `.footer__version`, blocking targeted hotfix cache-busts (`85d6d8a`: `home-layout.css?v=1.8.2` while `.footer__version` remained `v1.8.1`).

This CI/tooling change cuts full `48`-cell verification and PR turnaround latency without altering [`.github/workflows/static.yml`](../../../.github/workflows/static.yml) or any live site HTML, CSS, client JS, or i18n JSON file.

## Decisions

- **Parallel Unified Worker Pool ([`tools/regress.mjs`](../../../tools/regress.mjs)):** Replace `waitUntil: 'networkidle'` with deterministic `waitUntil: 'load'` + `i18n:changed` / `data-lang` + `document.fonts.ready` readiness; execute all `48` cells and post-matrix suites in a shared `concurrency=4` worker pool; distribute multi-click interactive widget drills across representative desktop/mobile contexts without dropping any static layout, CSP, SEO/OG, JSON-LD, touch-target, or `SR-6`/`SR-7` assertion; add `--fast` (`24` cross-axis cells), `--routes <csv>`, and `--concurrency <n>` CLI flags.
- **Dynamic Source-of-Truth Parity & False-Positive Guards:** Derive chrome labels, head titles/descriptions, and Services head metadata directly from [`assets/i18n/`](../../../assets/i18n/en.json), [`i18n/`](../../../i18n/main.en.json), and [`services/*/i18n/`](../../../services/forward-deployed-engineer/i18n/fde.en.json); read canonical `.footer__version` and menu/footer structural counts from [`index.html`](../../../index.html); enforce semver `?v=X.Y.Z >= .footer__version`; ignore `chrome-extension://` PDF aborts, `net::ERR_ABORTED` on `.mp4`/`.pdf` range streams, and close-time aborts while keeping `HTTP >= 400` responses strict.
- **Lean PR Workflow ([`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)):** Add PR `concurrency` cancelation, `/tmp/pw-ci` caching via `actions/cache@v4`, a docs-only (`*.md`, `docs/**`) fast-path that runs the `6` Python checks and skips Chromium, and `--screenshots failures` with conditional artifact uploads (`failure()` or `workflow_dispatch`).
- **Documentation Sync (`SR-4`):** Update [`tools/README.md`](../../../tools/README.md), [`README.md`](../../../README.md), [`CHANGELOG.md`](../../../CHANGELOG.md), and `docs/v4/` plan and completion-report indexes.

## Verification

- `node --check tools/regress.mjs` passes cleanly.
- `node tools/regress.mjs` passes `48/48` (`--screenshots failures` and `--screenshots modals`), `24/24` (`--fast`), and `8/8` (`--routes /,/resume/`) with `failures: 0`.
- All `6` Python integrity scripts (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) exit `0`.
- GitHub Actions `verify` check passes green on PR `ci/lean-regress-matrix`.
