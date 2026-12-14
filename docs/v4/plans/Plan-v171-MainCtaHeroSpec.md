# Plan · Main Internal CTA Spec (`#103`), Single-Family Archivo & Hero Stage Polish · v1.7.1

## Context

Following `v1.7.0` (PR `#102`, merged `13 Dec 2026`), Main (`index.html`) split internal calls to action across glaring solid white `9999px` navbar/footer pills and dark translucent capsules while `Google Sans` (`54 KB` preloaded across all ten canonical pages) was used on only six selectors. Meanwhile, `/design-system/` (`05 · Atomic design`) still documented only the legacy `0px` `.cta` atom, and Main Hero's desktop subline read small over the atmospheric grid beams.

Version `v1.7.1` syncs the post-`#102` `SR-4` ledger, unifies the entire site on single-family `Archivo`, locks the `CTA-D` internal CTA hierarchy and quieted Footer external-link separation across shared chrome (`#103`), scales Main Hero's subline into the `HERO-3` `3px` architectural left rail, and updates `/design-system/` with live interactive Dark/Light role and state specimens.

## Decisions

- **Post-`#102` `SR-4` Ledger Sync:** Replace `pending PR` / `pending merge` in `CHANGELOG.md` and `v170-main-cut-line-completion-report.md` with `#102` (`13 Dec 2026`) and promote `v1.7.0` to row 1 of `README.md` Section 7 (`Latest Changes`, capped at `5` releases).
- **Single-Family `Archivo` (`fonts.css`, `tokens.css`, `home-layout.css`):** Retire all `Google Sans` `@font-face` rules, the `--font-heading` split, the `54 KB` `google-sans-normal.woff2` `<link rel="preload">` tags across all ten canonical pages, and `assets/fonts/google-sans/`. Set Main section `H2` headlines and `#work` / `#services` / `#about` card `H3` titles to `Archivo` `w600` (`-0.030em` `H2` / `-0.026em` `H3` optical tracking).
- **Compact `CTA-D` Hierarchy & Footer External-Link Separation (`cta.css`, `nav.css`, `footer.css`):**
  - Keep `9999px` capsule geometry paired with a `0.78rem` kinetic micro-chevron (`0.35rem` gap) and tightened horizontal padding across internal CTAs (`Navbar`: `0 0.78rem 0 0.90rem` at `36px`; `Cards`: `0 0.80rem 0 0.92rem` at `38px` desktop / `44px` mobile; `Footer`: `0 0.96rem 0 1.10rem` at `42px` desktop / `44px` mobile).
  - Retire solid white resting pills in favor of two non-glare tiers: Tier-1 focal actions (`Navbar Contact`, `Footer Start a conversation`) use `Archivo` `w700` on obsidian `#14101D` (`Dark`) / tinted `#F5EEFF` (`Light`) lifting to `#A100FF` on hover/focus; Tier-2 card/section actions use `Archivo` `w600` on smoked dark glass over photos and `--surface-raised` on flat grounds.
  - Decouple `.footer__links` (`jd@jdsaire.com`, `LinkedIn`, `GitHub`) from `.cta` across all ten canonical pages, setting quiet secondary channel rows (`0.88rem` `Archivo` `w500`, muted ink with `#A100FF` glyphs and a subtle `2.5rem` hairline separator) below `.footer__cta`.
  - Retain legacy subpage body `.cta` elements (Briefs `01–04`, History, Résumé, Contact, Feedback, Legal dialogs) for follow-up Issue `#101`.
- **Main Hero `HERO-3` Subline & Refined Stage Chrome (`hero.css`):** Keep `.hero__stage` strictly CTA-free above the fold, scale `.hero__sub-hl` smartly on desktop (`clamp(1.125rem, 1.85vw, 1.70rem)`, `max-width: min(54rem, 58ch)`) as a `3px solid #A100FF` left-rail block (`w500` Medium over a `rgba(var(--ground), 0.50)` legibility pocket) while preserving compact mobile fit (`1.04rem`, `<=34ch`), add a center-left radial vignette to `.hero__scrim`, calibrate beam peak opacity, and quiet Light-theme `.hero__pause-btn` resting borders.
- **Design System Sync (`design-system/`, `DICTIONARIES.md`):** Expand `/design-system/` (`05 · Atomic design`) with live Dark/Light interactive `CTA-D` role specimens (`Navbar Focal`, `Photo Card Overlay`, `Flat Surface Card`, `Closing Footer CTA`, `Passive Status Badge`, `External Channel Row`) and pinned `Default` / `Hover` / `Focus` states (`+20` keys -> `103` Design System keys, `1,337` total EN/ES keys), and sync `02 · Typography` (`Archivo` scale rows) and `04 · Icons` (`2.3 CTA-D micro-chevron`).
- **Cache-Bust & Matrix Assertions (`v1.7.1`):** Update `.footer__version` and `?v=1.7.1` across all ten canonical pages without altering `SR-2` inline script hashes, and update `tools/regress.mjs` for `v1.7.1`, `Archivo`, `CTA-D`, `.footer__link`, `HERO-3`, and `#ds-cta-roles` verification.

## Verification

- `python3 tools/authorship.py --range origin/main..HEAD`, `python3 tools/parity.py`, `python3 tools/links.py`, `python3 tools/orphans.py`, `python3 tools/order.py --strict`, and `python3 tools/imagery.py` pass with zero failures.
- `node tools/regress.mjs` passes all `40/40` headless Chromium matrix cells across Dark/Light, EN/ES, and Desktop/Mobile viewports with zero CSP/console errors and `>=44x44` mobile touch targets.
