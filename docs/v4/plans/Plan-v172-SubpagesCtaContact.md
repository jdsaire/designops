# Plan · Subpage `CTA-D` Rollout (`#101`) & Contact Inquiry Alignment (`#99`) · v1.7.2

## Context

Version `v1.7.1` (`#104`, merged `13 Dec 2026`) standardized Main (`/`), shared navigation, and shared footer controls on single-family `Archivo` and compact `CTA-D` (`9999px` capsules + `0.78rem` kinetic micro-chevrons) while deferring remaining subpage CTAs (`#101`) and Contact inquiry track alignment (`#99`) to this release.

Version `v1.7.2` syncs the post-`#104` `SR-4` ledger, retires all legacy `0px` square `.cta` rules across shared stylesheets, promotes `.capsule-cta--focal` tokens in `shared/cta.css`, aligns `/contact/` `#engagementType` options with client-side `?service=` URL pre-selection (`#99`), and migrates Briefs `01–04`, History, Résumé, Contact, Feedback, Design System UI icons, and Legal privacy choice dialogs across all ten canonical pages onto `CTA-D` (`#101`).

## Decisions

- **Post-`#104` `SR-4` Ledger Sync:** Replace `pending PR` / `pending merge` in the `v1.7.1` row of `CHANGELOG.md` and `v171-main-cta-hero-spec-completion-report.md` with `#104` (`13 Dec 2026`) and promote `v1.7.1` into row 1 of `README.md` Section 7 (`Latest Changes`, capped at `5` rows).
- **Shared `CTA-D` Consolidation (`assets/css/shared/{cta,legal,carousel,footer,channels}.css`):**
  - Retire legacy `.cta`, `.cta__label`, `.cta__icon` (`2rem` square), duplicated `.legal-dialog .cta*` / `.ctaset .cta*`, and `.dl__cta-l` / `.dl__cta-i` CSS rules.
  - Export `.capsule-cta--focal` (Tier-1 obsidian `#14101D` Dark / `#F5EEFF` Light -> `#A100FF` hover/focus, `Archivo w700`, `42px` desktop / `44px` mobile), `.capsule-cta__glyph`, and shared `.ctaset` layout from `shared/cta.css`.
  - Add `.legal-dialog .capsule-cta` contrast separation (`var(--surface-hover)` on `var(--surface-raised)` dialogs, `min-height: 44px`).
- **Contact Track Alignment & Submit Upgrade (`contact/`, `feedback/`, `contact.js`, `contact.css`):**
  - Replace the five legacy `engagementType` options with four Services-aligned tracks (`fde`, `educator`, `web-architect`, `other`), update the details placeholder in EN/ES (`29` -> `28` Contact keys, `1,336` total EN/ES keys), and parse `?service=` safely on `init()`.
  - Upgrade Contact and Feedback `.submit-btn` controls to `.capsule-cta.capsule-cta--focal`.
- **Remaining Subpages & Legal Modal Migration (`work/*/`, `history/`, `resume/`, `design-system/`, all `10` HTML pages):**
  - Link `shared/cta.css` on Briefs `01–04`, strip legacy `.ctaset .cta*` / `.cta__label` inline styles, recompute exact per-brief `SR-2` `style-src-elem` SHA-256 CSP hashes, and convert all `.ctaset` and `.dl__cta` actions to `CTA-D` capsules (preserving `.reveal__btn` progressive disclosures).
  - Upgrade History's six carousel CTAs (`dl__cta capsule-cta`, routing Lab Slide 03 to `../contact/?service=fde` and Pre-Lab Slide 03 to `../contact/?service=educator`), Résumé's mobile PDF Download (`.capsule-cta--focal.rv-btn`) and no-JS fallback, Design System's `04 · Icons` chevron pill (`.ds-ico-chev`), all `#legalChoices` action buttons, and footer `.footer__link` spans across all ten pages.
- **Verification & Cache-Bust (`v1.7.2`):** Bump `?v=1.7.2` and `.footer__version` `v1.7.2` across all ten canonical pages and expand `tools/regress.mjs` to assert zero legacy `.cta` elements globally plus subpage `CTA-D` and `?service=` pre-selection behavior.

## Verification

- `python3 tools/authorship.py --range origin/main..HEAD`, `python3 tools/parity.py`, `python3 tools/links.py`, `python3 tools/orphans.py`, `python3 tools/order.py --strict`, and `python3 tools/imagery.py` pass with zero failures.
- `node tools/regress.mjs` passes all `40/40` headless Chromium matrix cells across all ten canonical pages plus `/contact/?service=fde|educator|web-architect` verification with zero console or CSP errors.
