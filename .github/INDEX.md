# .github/

Repository templates and deployment workflow for GitHub.

| Path | Purpose |
|---|---|
| [`pull_request_template.md`](pull_request_template.md) | Checklist and verification record required on every pull request |
| [`ISSUE_TEMPLATE/user-story.md`](ISSUE_TEMPLATE/user-story.md) | User story and Gherkin acceptance-criteria template for GitHub Issues |
| [`hooks/pre-commit`](hooks/pre-commit) · [`hooks/commit-msg`](hooks/commit-msg) | Local git hooks invoking [`../tools/authorship.py`](../tools/authorship.py) (`git config core.hooksPath .github/hooks`) |
| [`workflows/ci.yml`](workflows/ci.yml) | Pull-request regression checks (`9` `tools/*.py` checks including `authorship.py`, `locales.py --check`, `release.py --check`, and `readme.py --check`, plus `48`-cell headless Chromium matrix) |
| [`workflows/pr-issues.yml`](workflows/pr-issues.yml) | Pull-request issue-link validator (`opened`, `edited`, `reopened`, `synchronize`, `ready_for_review`): checks the plain-text `- Issue:` contract and cross-checks GraphQL `closingIssuesReferences` via [`../tools/pr_issues.py`](../tools/pr_issues.py) |
| [`workflows/static.yml`](workflows/static.yml) | GitHub Pages deployment workflow triggered on pushes to `main` |
| [`workflows/release.yml`](workflows/release.yml) | Automatic GitHub Release creation (`Latest`) on pushes to `main` when `.footer__version` introduces an untagged SemVer |
