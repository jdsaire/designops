# Plan · History Predecessor Labels, Issue Templates & Release Ledger · v1.6.1

## Context

Following PR `#90` (`v1.6.0`, merged `8 Dec 2026`) and PR `#91` (`?v=1.6.0` cache busting, merged `8 Dec 2026`), the `/history/` timeline item `Single-page portfolio (v1)` still linked directly to `jdsaire/jdigital` and `jdsaire/legacy-desops` (`history/index.html` lines `349-350`) with metadata `Live · two repositories`. Retiring those early staging repositories from public view requires converting both references to non-clickable archived labels so `/history/` maintains zero broken outbound links.

In addition, `.github/ISSUE_TEMPLATE/user-story.md` used four-space indentation instead of a fenced Gherkin code block, `.github/pull_request_template.md` omitted direct Issue and target Semantic Versioning (`SemVer`) fields, and `README.md` / `CHANGELOG.md` still listed `#87` and `#90` as `pending merge` without recording `#91`. Issue `#92` tracks this `v1.6.1` patch release on branch `fix/v161-history-repo-hygiene` from `9550c6e`.

## Decisions

- **Archived Predecessor Labels (`history/index.html`, `history/i18n/history.{en,es}.json`, `evolution.css`):** Update `about_jr_single_meta` to `Archived · two repositories` (EN fallback and JSON) and `Archivado · dos repositorios` (ES), keeping total dictionary keys unchanged at `1,266` per language (`203` in `history`). Convert the two retired GitHub links to non-interactive `<span class="jr-link jr-link--archived">` elements styled with `var(--color-text-muted)` and a `1px solid var(--color-border-soft)` border to preserve dark and light WCAG AA contrast without underline or hover shift.
- **Agile Issue & PR Templates (`.github/`):** Upgrade `.github/ISSUE_TEMPLATE/user-story.md` to fenced `gherkin` blocks with default label `new`, and add `Issue: Closes #` and `Target SemVer` fields under `Brief and plan` in `.github/pull_request_template.md`.
- **SemVer Cache-Bust & Ledger Sync (`v1.6.1`):** Bump `.footer__version` (`v1.6.1`) and `?v=1.6.1` query strings on stylesheets and scripts across all ten canonical pages, update `tools/regress.mjs` and `tools/README.md` to assert `v1.6.1`, record merged dates for `#87` (`7 Dec 2026`), `#90` (`8 Dec 2026`), `#91` (`8 Dec 2026`), and `v1.6.1` across `CHANGELOG.md`, `README.md`, and `docs/v4/` indexes.
- **No Unrelated Copy or Stub Changes (`SR-2`, `SR-3`):** Inline `<script>` and `<style>` SHA-256 hashes, redirect stubs (`about/`, `report/`, `work/designops-system/`, `work/front-end-evolution/`, `work/yape-trust-verify-brief/`), and brief read times remain unchanged.

## Verification

- `python3 tools/parity.py`, `python3 tools/links.py`, `python3 tools/orphans.py`, `python3 tools/order.py --strict`, and `python3 tools/imagery.py` exit `failures: 0` / `out of place: 0`.
- `node tools/regress.mjs` passes all `40/40` headless Chromium matrix cells with `.footer__version === "v1.6.1"`, `?v=1.6.1` asset parity, zero console errors, zero horizontal overflows, and intact `SR-2` inline hashes.
- Sole commit author and committer is `Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`.
