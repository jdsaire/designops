# Completion report · PR #54 · v1.4.1 · The Résumé carries CV v11

**Branch:** `site/resume-v11` on `140bfba` · **Author:** jdsaire · **Pull request:** https://github.com/jdsaire/designops/pull/54 · **Merge:** manual (the résumé dictionaries change) · **Plan:** [`Plan-v141-ResumeV11.md`](../cc-plans/Plan-v141-ResumeV11.md)

## What a reader now sees

- **The Résumé** shows the re-locked CV v11 in English and Spanish, on every viewer path: the browser's own viewer on computers, and the fitted sheet with its Download on phones and tablets. The summary opens "I connect design and technology with AI" / "Conecto diseño y tecnología con IA"; the projects are jdsaire.com, AccreditaPass and Trust & Verify. Education now reads Professional Certifications (2026) / Certificaciones Profesionales (2026), led by Microsoft Full-Stack Developer; then Claude Academy (2026); then the IBM agents specialization, in progress, last.
- **The release** beside the wordmark reads v1.4.1.
- Nothing else changes: the page's layout, viewer, label, hint and button are as in v1.4.0.

## Why

The Microsoft Full-Stack Developer Professional Certificate issued in November 2026. v10 still printed it as a specialization in progress, which undersold the record during the applications round.

## Gates

| Gate | Released by | Effort | Elapsed (budget 30 min) | Notes |
|---|---|---|---|---|
| Plan | Accept plan and Auto Mode (Plan Mode) | Medium | — | Release label v1.4.1 ruled through /ask; the Chrome 158 floor was being made in the background (about 15 min, 132 cells, all 0) |
| G1 · PDFs, references, release rows | APPROVED RV11 G1 | Medium | at most about 8 min (release clock not read) | — |
| G1 delta · re-locked pair | APPROVED RV11 G1 | Medium | 2 min 26 s | v11 re-locked before merge (GR-Q237…Q239, GR-Q241); the morning pair replaced in the open PR |
| G2 · Regression and PR | APPROVED RV11 G2 | Medium (suggested Low) | about 20 min: the 120-cell matrix ran 15 min 58 s | Main's cells re-run once with the ticker masked |

## Commits

- `72f77e3` feat(resume): CV v11 PDF pair
- `09369a4` fix(resume): PDF references to the v11 hashes
- `587a950` chore(release): v1.4.1
- `ceeb79d` docs: v1.4.1 plan and completion report archived
- `7d5781c` feat(resume): re-locked CV v11 PDF pair
- `c212c77` fix(resume): PDF references to the re-locked v11 hashes
- this report update

## Files

| File | sha256 (first 16) | Source |
|---|---|---|
| `assets/docs/CV_Juan_Diego_Saire_EN.pdf` | 416b273f69edaff5 | `governing-files/cv/current/`, byte for byte |
| `assets/docs/CV_Juan_Diego_Saire_ES.pdf` | 8c60ba702fcc8148 | `governing-files/cv/current/`, byte for byte |

The morning v11 pair (47b60f03…, a9696786…) shipped first in this PR and was replaced before merge; the register keeps it in `cv/drafts/v11/_pre-harvest-2026-11-30/`. Each address carries the file's short sha256 as its query: `?v=416b273f` (EN) and `?v=8c60ba70` (ES), in `resume/i18n/resume.{en,es}.json` (`resume_cv_href`) and the two English fallback links in `resume/index.html`. The names and embedded titles (CV_Juan_Diego_Saire_EN / _ES) are unchanged; both files are one page.

## Checks

- **Regression matrix (once, at G2):** inspect 1.1.0 @ 8ba81f4, ten pages, full Chrome grid (390/768/1440 × dark/light × EN/ES), 120 cells; WebKit none (no CSS or JS changed). Floor key 8ba81f4 · chrome 158.0.8127.38 · webkit 2359, made at preflight (132 cells, 0 above 0 px). Result: 79 identical and 41 differ. 39 of those are the badge alone (31 px at 1440 on every page). The other two were Main 768 dark EN (the work-card scroller) and Main 1440 light ES (the logo ticker), in areas this PR doesn't touch. On Main's re-run with `.ticker__lanes` masked, as at PR #53, the 768 cell came back identical and the 1440 cells show only the badge. Text counts 0. The 2 failed requests are Chrome's own PDF viewer on resume/ 1440, and the base shows the same two. Layout shift: Contact 390 at 0.0473, within the base's own range (0–0.0505).
- **Re-locked pair (G2 delta):** resume/'s 12 Chrome cells re-run against the same floor: 8 identical, 4 differ by the badge alone (31 px at 1440). Layout shift 0 at 390 and 1440. The served files hash equal to the register (74,975 B and 77,367 B).
- **Repository tools at the tip:** parity, links, orphans and imagery end `failures: 0`; `order.py --strict` reads 0.
- **Read time (SR-3):** not applicable. No brief's shown text changed.
- **Content policy (SR-2):** no inline script changed.
- **Evidence assets:** none beyond the matrix's own before/after pairs.

## Dictionaries

| Pair | Change | Keys per language |
|---|---|---|
| Résumé `resume/i18n/resume.{en,es}.json` | `resume_cv_href` query only | 9 → 9 |

## Documentation touched (SR-4)

`README.md` and `CHANGELOG.md` (the v1.4.1 row; #53 dated 16 Nov 2026) · `docs/v4/cc-plans/README.md` · `docs/v4/cc-completion-reports/README.md`.

Checked, and none needed: `assets/docs/README.md` (the names are fixed and a new version replaces the file under the same name); `DICTIONARIES.md` (no counts move).

## Open, for the next run

- The site lane was open for this PR by one-run exception (RV11-Q1 over GR-Q219).
- Safari's own viewer is checked by hand on JD's Safari.
