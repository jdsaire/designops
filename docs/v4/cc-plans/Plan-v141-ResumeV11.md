# Plan · Résumé v11 · v1.4.1 · P-CC-ResumeV11-v1_0

## Context
Microsoft Full-Stack Developer Professional Certificate issued Nov 2026 (EVIDENCE C15). jdsaire.com/resume/ still serves CV v10, which prints it as "in progress". CV v11 is promoted (GR-Q236). This PR swaps the PDF pair byte for byte, moves the cache-busting queries, and ships as **v1.4.1** (ruling L, JD via /ask, 30 Nov). Rulings: RV11-Q1 push at G2 despite GR-Q219 · RV11-Q2 badge on ten pages · RV11-Q3 #53 dated 16 Nov 2026.

## Re-measured at plan (18:10, 30 Nov)
- origin/main = 140bfba after fetch: no drift. Brief instructions 1–6 as in the prompt's verified_state, nothing moved.
- b1 floor run (key 8ba81f4_chrome-158.0.8127.38_webkit-2359, 132 cells): **still running at 11 min**, no floor file yet. Over the 10-min line, so reported here. Expected ~11–15 min (PR #53: 240 cells in 19½ min). It's only needed at G2: its completion notice is read when it arrives, before G2 starts. Its duration becomes G2's expected matrix time (~10 min for 120 tip-vs-base cells, in the background shell). If it fails or writes no floor, the guardrail applies: base-vs-base for the 120 cells at G2 first.
- Ruling F (cells above 0 in the floor) is asked through /ask only if b1 shows any, at the point its result is read.

## After acceptance, first action
Append to `out/active/PRE-MAX/PRE-MAX-CHANGELOG.md`: `RV11-L release label v1.4.1 (patch, v1.3.1 precedent) · JD via /ask (Recommended)`.

## G1: files and commits (worktree `repos/designops-rv11`, branch `site/resume-v11` from 140bfba, tip served on 127.0.0.1:8002)
1. `feat(resume): CV v11 PDF pair`: `cp governing-files/cv/current/CV_Juan_Diego_Saire_{EN,ES}.pdf assets/docs/`; shasum equal to 47b60f03…2bbf / a9696786…8940.
2. `fix(resume): PDF references to the v11 hashes`:
   - `resume/i18n/resume.en.json:7` ?v=83c1e4cc → 47b60f03
   - `resume/i18n/resume.es.json:7` ?v=6bbf0fa7 → a9696786
   - `resume/index.html:222, :228` ?v=83c1e4cc → 47b60f03
3. `chore(release): v1.4.1`:
   - `.nav__version` v1.4.0 → v1.4.1 on ten pages (/, about, contact, design-system, feedback, resume, work/{accreditapass, airport, portfolio-evolution, trust-verify-brief})
   - `README.md` (newest-first) and `CHANGELOG.md` (oldest-first): a v1.4.1 row ("The Résumé carries CV v11: the Microsoft Full-Stack Developer certificate now under Professional Certifications, in English and Spanish"; the plan and report links point at the G2 paths); the #53 "pending merge" → 16 Nov 2026.

   Row wording is docs, not site copy, and follows the existing rows' register.

G1 checks: inspect gate mode (resume/ + badge pages, Chrome 390/1440 dark, EN+ES, --digest-always) · console 0 · overflow 0 · parity/links/orphans/imagery 0 · order --strict 0 · served-PDF shasum via 8002 = source · title + 1 page · 0 old hashes outside docs/ · badge v1.4.1 ×10.
Review: 127.0.0.1:8002/resume/ in the preview browser, 1440 / 768 / 390, both themes, EN+ES, Education lines, Download network 200 on the new queries. Safari is JD's own check.
**STOP: APPROVED RV11 G1.**

## G2: matrix, docs, PR
- inspect regression: tip 8002 vs base 8000, `--pages all --full --webkit none --floor <158 key file>`, background shell, out `closing/PR-v11-run/records/G2/`. Expected differences: the badge ×10 and the resume PDF content. Anything else is a finding: delta-fix, then re-run the affected cells only.
- Close checks (last lines), SR-2 no inline-script change, SR-3 n/a, SR-4 list, attribution grep 0.
- `docs/v4/cc-plans/Plan-v141-ResumeV11.md` (this plan as accepted) + `docs/v4/cc-completion-reports/v141-resume-v11-completion-report.md` + their `docs/v4/cc-plans/README.md` and `cc-completion-reports/README.md` rows.
- PR body from `.github/pull_request_template.md`, checklist filled in. Push, then `gh pr create`, auto-merge off (dictionaries touched → never auto-merge). Then `docs: record PR number`, push again, print the URL.
**STOP: APPROVED RV11 G2.**

## Archive
`closing/PR-v11-run/TRIGGER-CW-POST-DEPLOY-SYNC-PR<n>.md`; the six-line relay + Cowork paste block in chat; stop servers 8000 and 8002.

## Budgets
Plan / G1 / G2: 30 min each, Medium. Suggested efforts for the record: G1 Medium (mechanical edits plus the review), G2 Low (matrix, push, archive).

## Verification
The hashes and queries above; the visual review at G1; one 120-cell Chrome matrix at G2 against the Chrome 158 floor; tools/*.py at 0; PR URL printed, unmerged, sole author jdsaire.
