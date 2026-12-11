# .github/

Repository templates and deployment workflow for GitHub.

| Path | Purpose |
|---|---|
| [`pull_request_template.md`](pull_request_template.md) | Checklist and verification record required on every pull request |
| [`ISSUE_TEMPLATE/user-story.md`](ISSUE_TEMPLATE/user-story.md) | User story and Gherkin acceptance-criteria template for GitHub Issues |
| [`hooks/pre-commit`](hooks/pre-commit) · [`hooks/commit-msg`](hooks/commit-msg) | Local git hooks invoking [`../tools/authorship.py`](../tools/authorship.py) (`git config core.hooksPath .github/hooks`) |
| [`workflows/ci.yml`](workflows/ci.yml) | Pull-request regression checks (`tools/*.py` including authorship guard and 40-cell headless Chromium matrix) |
| [`workflows/static.yml`](workflows/static.yml) | GitHub Pages deployment workflow triggered on pushes to `main` |
