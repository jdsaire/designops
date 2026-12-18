## What changed for a reader

<!-- What a visitor sees or can now do; "nothing visible" with the reason if so. -->

## Brief and plan

<!-- Plain text only (never wrap closing keywords in backticks; repeat Closes per issue).
     Examples: Closes #77 | Closes #78, Closes #79 | Partial #79 (Phase 1) | None (reason)
     Helper: python3 tools/pr_issues.py --create --closes 77 --title "..." -->
- Issue: Closes #
- Target SemVer: `v`
- Brief:
- Plan (archived):

## Gates

| Gate | Released by |
|---|---|
| Plan | Accept plan and Auto Mode (Plan Mode) |

## Checks run

| Check | Result |
|---|---|
| Regression matrix (once, at the regression gate) | |
| Evidence assets (scope ruled by /ask) | |
| Parity (`python3 tools/parity.py`) | |
| Links (`python3 tools/links.py`) | |
| Read time (SR-3, where copy or a width's content changed) | |
| Release & footer (`python3 tools/release.py --check`; auto-tags on merge via `.github/workflows/release.yml`) | |

## Documentation (SR-4)

- [ ] Folder READMEs for every file added, moved, renamed or removed
- [ ] Root README folder map
- [ ] DICTIONARIES.md key counts
- [ ] `docs/` index lines for the plan and the completion report
- [ ] Standing rules or specs this change amends
- [ ] Or: none needed, because …

## Authorship

- [ ] Sole author and committer jdsaire; no AI attribution in commits, this text or any file
