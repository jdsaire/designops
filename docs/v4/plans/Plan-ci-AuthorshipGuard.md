# Plan · Sole-Author Git Identity & Attribution Guard · Issue #95

## Context

Commit `8729f1f1` (PR `#91`, `9 Dec 2026`) was authored in a clean environment without `git config user.name` / `user.email` configured, causing GitHub to attribute that single commit to `GitHub Web Flow` (`web-flow`). While all five sibling portfolio repositories remain single-contributor (`jdsaire`), none of the six repositories enforced commit identity or attribution checks in Continuous Integration (CI) or local git hooks.

Issue `#95` closes this gap across `jdsaire/designops` without altering `main` history, `LICENSE`, `DICTIONARIES.md` (`1,266` keys), or any live site runtime page.

## Decisions

- **Standard-Library Guard Script ([`tools/authorship.py`](../../../tools/authorship.py)):** Verifies exact `Author` (`Juan Diego S. <88201583+jdsaire@users.noreply.github.com>`), exact `Committer` on PRs (permitting GitHub's merge committer only on merge commits during `push` events), zero `noreply@github.com` or unauthorized trailer/tool strings in commit messages, and zero forbidden attribution strings in added diff lines.
- **Local Git Hooks (`.github/hooks/pre-commit`, `.github/hooks/commit-msg`):** Blocks bad local commits before creation when `git config core.hooksPath .github/hooks` is active.
- **PR CI Gate ([`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)):** Sets `fetch-depth: 0` on `actions/checkout@v4` and runs `python3 tools/authorship.py` inside the `verify` job before the existing five Python validators and `40`-cell Chromium matrix.
- **Documentation Sync (`SR-4`):** Updates [`.github/INDEX.md`](../../../.github/INDEX.md), [`tools/README.md`](../../../tools/README.md), [`README.md`](../../../README.md), [`CHANGELOG.md`](../../../CHANGELOG.md), and `docs/v4/` plan and completion-report indexes.

## Verification

- `python3 tools/authorship.py --range origin/main..HEAD` passes (`failures: 0`), while `8729f1f1~1..8729f1f1` fails as expected.
- `python3 tools/parity.py`, `python3 tools/links.py`, `python3 tools/orphans.py`, `python3 tools/order.py --strict`, `python3 tools/imagery.py`, and `node tools/regress.mjs` (`40/40`) pass cleanly.
