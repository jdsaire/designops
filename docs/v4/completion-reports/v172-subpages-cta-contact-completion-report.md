# Completion report · v1.7.2 · Subpage `CTA-D` rollout (`#101`) & Contact inquiry alignment (`#99`)

**Branch:** `feat/v172-subpages-cta-contact` (from `main` @ `e20b9d2`) · **Author:** jdsaire · **Pull request:** [#105](https://github.com/jdsaire/designops/pull/105) · **Merge:** manual (merged 14 Dec 2026) · **Plan:** [`Plan-v172-SubpagesCtaContact.md`](../plans/Plan-v172-SubpagesCtaContact.md)

## What a reader now sees

- **Unified `CTA-D` Capsules Across Every Subpage (`work/*/`, `history/`, `resume/`, `contact/`, `feedback/`, `design-system/`, `#legalChoices` on all `10` pages):**
  - Retired all legacy `0px` square `.cta`, `.cta__icon`, `.dl__cta-i`, `.submit-icon`, and `.rv-btn--primary` rules across shared stylesheets and page styles (`shared/{cta,legal,carousel,footer,channels}.css`, `contact.css`, `resume.css`, `design-system.css`).
  - Upgraded Contact and Feedback submit buttons and Résumé's mobile PDF Download button to Tier-1 `.capsule-cta--focal` pills (`9999px`, `Archivo w700`, obsidian `#14101D` Dark / `#F5EEFF` Light lifting to `#A100FF`, `>=44px` height).
  - Upgraded Briefs `01–04` (`.ctaset` and Act 3 / Keep Exploring `.dl__cta` clusters, linking `shared/cta.css` with updated per-brief `SR-2` `style-src-elem` SHA-256 hashes), History's six manifesto carousel CTAs, Résumé's no-JS fallback, Design System `04 · Icons` chevron specimen (`.ds-ico-chev`), and `#legalChoices` modal buttons across all ten canonical pages onto compact `CTA-D` capsules, and removed leftover `.cta__label` spans from all `30` external `.footer__link` elements.
- **Contact Inquiry Alignment & `?service=` Pre-Selection (`contact/`, `contact.js`, `history/`):**
  - Replaced legacy `engagementType` options with four structured Services tracks (`01 · Forward Deployed Engineer`, `02 · AI Educator`, `03 · AI Web Architect`, `04 · General Inquiry`) and synced EN/ES dictionaries (`contact.{en,es}.json` `28` keys -> `1,336` total keys across `14` dictionaries, formal Spanish `usted`), updating History manifesto Slide 03 links to `../contact/?service=fde` and `../contact/?service=educator`.
  - Added client-side URL `?service=fde|educator|web-architect` query parsing on `contact.js` `init()` so clicks from Main `#services`, nav Services menus, and History pre-select the matching track cleanly.
- **Release Ledger Sync & `v1.7.2` Verification:** Synced PR `#104` (`13 Dec 2026`) in `CHANGELOG.md`, `v171-main-cta-hero-spec-completion-report.md`, and `README.md` Section 7; bumped `?v=1.7.2` and `.footer__version` `v1.7.2` across all ten pages; expanded `tools/regress.mjs` to enforce zero remaining legacy `.cta` elements globally plus subpage `CTA-D` and `?service=` assertions.

## Checks

- **Repository static gates:** `tools/authorship.py`, `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, `tools/order.py --strict`, and `tools/imagery.py` pass with zero failures (`1,336` keys, `0` orphans, `0` out of place, `0` broken links).
- **Headless Chrome 40-cell matrix (`tools/regress.mjs`):** All `40/40` matrix cells plus `/contact/?service=fde|educator|web-architect` flow checks pass with zero console or CSP errors, verifying `v1.7.2` cache-busting, zero legacy `.cta` remnants across the entire site, `CTA-D` capsules across all subpages and modals, and `>=44x44` mobile touch targets.

## Documentation touched ([SR-4](../STANDING-RULES.md#sr-4--documentation-travels-with-the-change))

- [`CHANGELOG.md`](../../../CHANGELOG.md), [`README.md`](../../../README.md), [`DICTIONARIES.md`](../../../DICTIONARIES.md), [`assets/css/shared/README.md`](../../../assets/css/shared/README.md), and [`tools/README.md`](../../../tools/README.md).
- [`v171-main-cta-hero-spec-completion-report.md`](v171-main-cta-hero-spec-completion-report.md), [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v172-SubpagesCtaContact.md`](../plans/Plan-v172-SubpagesCtaContact.md), and this completion report.
