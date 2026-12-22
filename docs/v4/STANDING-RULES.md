# Standing rules

Rules that outlive the run that introduced them. Each one names the run it came from and the
reasoning behind it, so a later change can weigh it rather than trip over it. A rule leaves this
file only by an explicit decision, recorded the same way it arrived.

---

## SR-1 · No submitted value is ever written back into the document

**In force from:** S10D (Contact, locked organism), 20 Sep 2026.

No value that arrives through a form on this site may be assigned to `innerHTML`,
`outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or a `Function` constructor, or
interpolated into a string that becomes markup. Any future display of a submitted value is escaped
text — `textContent`, or an attribute set through `setAttribute` — never markup.

**Why.** The site is static. There is no database, no server-side code of our own, no login and no
session, and the contact form posts to a third-party endpoint. Nothing submitted through it can
write to this repository or to the deployed pages, so the classic injection paths do not exist
here. What does exist is the possibility of a later change that echoes a submitted value back onto
the page — a confirmation that repeats the message, a preview, an error that quotes the input. That
change would create the injection surface in one commit, and it would look harmless while doing it.

At the time this rule was written the surface was measured and found empty: across the Contact
page's entire script graph — `pages/contact/main.js`, `pages/contact/contact.js`, `core/i18n.js`,
`core/theme.js`, `core/progress.js`, `core/navchrome.js` and `core/paths.js` — there were zero
occurrences of any HTML-writing sink. The rule exists to keep it that way rather than to fix
something.

**How to apply.** When adding any display of user input, reach for `textContent`. If a design
genuinely needs markup in that position, the markup is authored in the page and only the text is
substituted. Reviewers: a diff that introduces `innerHTML` anywhere near a form value fails this
rule on sight.

---

## SR-2 · The Contact page's content policy is derived, not templated

**In force from:** S10D, 20 Sep 2026.

`contact/index.html` carries a `Content-Security-Policy` meta tag whose directives were derived
from what that page actually loads, and it must stay that way. Adding a script, a stylesheet, a
font, an image host or a network destination to that page means re-deriving the policy and
re-checking the console, not widening a directive until the warning stops.

**Why.** A policy copied from a template either blocks something the page needs or permits things
it does not, and both failures are silent. The inline theme bootstrap is admitted by a SHA-256
hash: **changing one byte of that script invalidates the hash and the page loads unthemed**, so the
hash is recomputed whenever that script changes.

**Known limits, recorded so they are not rediscovered.** GitHub Pages serves no response headers we
control, so a meta tag is the only vehicle available. `frame-ancestors`, `report-uri` and `sandbox`
are inert in a meta policy, which means this page has no clickjacking protection from CSP. Every page carries its own policy, derived from what that page loads; a new page derives its own before it ships, and the inline scripts' hashes are recomputed whenever one changes.

---

## SR-3 · A brief's read time is measured, never estimated

**In force from:** PR #40 (mobile organisms), 14 Oct 2026; ratified in the PR #40 sync (SY40-Q7), 16 Oct 2026.

A brief's hero read time is four numbers: English and Spanish, each for phones (below 768 px) and for 768 px and
up. Each is measured on the merged tip: the words the width shows in `main`, with reveal panels opened, divided by
230, rounded up. The hero shows one, chosen by `html[lang]` and the width in
`assets/css/shared/brief-charts.css`, with no keys and no script. Where all four round to the same number, the
brief shows that number alone.

**Why.** Phones show less than desktop (no charts, no chart footnotes, no in-card panels) and Spanish runs longer
than English, so a single number misstated three of four readers. The numbers live in markup and go stale silently.

**How to apply.** Re-measure all four numbers whenever copy changes or what a width shows changes, before the run
that made the change closes, and record per-cell words and minutes in the run's records.

---

## SR-4 · Documentation travels with the change

**In force from:** PR #41 (repository hygiene), ruled in the PR #40 sync (SY40-Q18), 17 Oct 2026. Binds every pull
request from PR #42 on.

A pull request that adds, moves, renames or removes a file also updates, in the same pull request, every README,
index and map that lists it: the folder's README, the root README's folder map, the dictionary map (key counts per
pair), the `docs/` index lines for its plan and completion report, and the standing rules or specs it changes.
Its completion report states which documentation files it touched, or "none needed" with the reason.

**Why.** PR #41 brought every folder to one standard, modelled on `jdsaire/accreditapass`. Documentation that is
refreshed only in clean-up passes drifts between them, and a stranger reads the drift as neglect.

**How to apply.** The pull-request template's documentation checklist is filled in before the final gate. Every
relative link in a touched README resolves; the parity check reports 0. A pull request that cannot meet this
says why in its completion report and opens a backlog line.

---

## SR-5 · Raster images are governed by their manifest

**In force from:** v1.2.0 (Design System), ruled in the PR #46 sync (SY46-Q1) and carried by SY51-Q6, 16 Nov 2026.

A raster image under `assets/img/` is listed in `imagery-manifest.json` with its budget, its label key and its round. It is never replaced by an SVG, re-encoded or swapped without a new round and a manifest update. The page that shows it carries the label key visibly in that section.

**Scope.** `tools/imagery.py` checks the rasters under `assets/img/work/`, `assets/img/services/`, `assets/img/history/`, and `assets/img/briefs/`: each listed, within its budget and width, EXIF stripped, and labelled on the page that shows it. The link-preview cards in `assets/img/og/`, the Résumé portrait and the credential badges are real captures or brand renders, not round imagery; they sit outside the check and carry no label (V120-Q5).

**Why.** PR #46 brought the first AI-generated images to Main. A manifest that names each file, its budget and its label is what keeps a later change from swapping an image without a round, or showing it without saying what it is.

**How to apply.** Run `python3 tools/imagery.py` after any change under `assets/img/work/`, `assets/img/services/`, `assets/img/history/`, or `assets/img/briefs/`; it ends `failures: 0`.

---

## SR-6 · Design System section headings follow the editorial concept-accent grammar

**In force from:** v1.6.0 (PR #90, 8 Dec 2026); evolved in v1.14.0 (`#89`, 22 Dec 2026).

Every `.ds-sec .ds-hero` display heading on [`design-system/index.html`](../../design-system/index.html) uses the Organism `.section__headline` scale (`clamp(1.85rem, 3.6vw, 3.35rem)`, Bold `700`, sentence case, `max-width: 28ch`, `1–2` lines desktop, `2–3` lines mobile) with **Variant A** emphasis: one full concept wrapped in `<em>...</em>` in italic `#A100FF` (`var(--color-brand-purple)`), `white-space: normal`, `box-decoration-break: clone`, and trailing punctuation kept outside `<em>`. Each heading pairs with a short non-redundant `.ds-head-lede` carrying a `3px solid var(--color-brand-purple)` left rail, solid `var(--color-brand-white)` ink, weight `400`, and `max-width: 48rem` (`1` line desktop).

**Why.** Moving from single-word purple slabs to declarative sentence-case headings aligns `/design-system/` with the rest of the site's editorial cadence, eliminates eyebrow/heading/lede redundancy in both EN and ES, and keeps contrast calm beneath the solid `#A100FF` sticky index bar.

**How to apply.** Verify in `tools/regress.mjs` that every `.ds-sec .ds-hero` has `textTransform === 'none'`, contains a single non-empty `em` concept span with transparent background, and keeps `overflow === 0` across ES and EN viewports.

---

## SR-7 · Desktop (>768) navbar dropdown overlays use seamless 1px hairline grids and chip hover states

**In force from:** v1.6.0 (PR #90, visual polish pass), 8 Dec 2026.

Every desktop/tablet (`>768`) navbar overlay panel (`.nav__menu` in [`assets/css/shared/dropdown.css`](../../assets/css/shared/dropdown.css)) must use a **seamless `1px` hairline grid**: `0` outer padding, `0px` crisp corners (`border-radius: 0`), `1px` `--border-hairline` cell dividers (`gap: 1px; background: var(--border-hairline)`), and compact symmetrical internal cell padding. Hover and keyboard focus highlights inside the overlay must lift the cell cleanly to `--surface-raised` with a `2px` top `--color-brand-purple` rule (`box-shadow: inset 0 2px 0 var(--color-brand-purple)`) and fill its metadata tag as a sharp brand-purple chip (`--color-brand-purple` background, `--color-on-brand` ink) — never translucent purple background washes or blurred square borders.

**Why.** Double container-plus-card padding produced dead outer margins around the icon grid, and translucent purple card washes read as unfocused rectangular blurs on both dark and light panels. Crisp hairline cells paired with an elevated surface step and high-contrast category chip preserve sharp architectural geometry across themes and govern all future `>768` navbar overlays.

**How to apply.** Keep `.nav__menu` outer padding at `0` and `border-radius` at `0` in `shared/dropdown.css`, keep `.ds-hover` in `design-system.css` aligned with `.nav__card:hover`, and verify computed geometry and tag-chip colors in `tools/regress.mjs`.

---

## SR-8 · Page index chassis (`nav[data-idx]`)

**In force from:** v1.8.3 (Index Chassis standardization), 16 Dec 2026.

Every page that carries an in-page section index (Work Briefs, Services tracks, Design System, and all future index-bearing pages) must consume the single shared engine ([`assets/css/shared/brief-index.css`](../../assets/css/shared/brief-index.css) and [`assets/js/core/brief-index.js`](../../assets/js/core/brief-index.js)) on a **full-width horizontal sticky top bar** (`top: var(--nav-height)`, `z-index: 60`) at every breakpoint—retiring page-scoped side columns (`<aside>`) and duplicate funnel bars:

- **`>=768px`:** `0px` `1px` `--border-hairline` stacked architectural cells (`NN ·` over single-line `UPPERCASE` label, `--surface-sunken` resting fill, `--surface-raised` + `2px` left `--color-brand-purple` rule on hover/focus, and `3px` left `--color-brand-purple` rule + purple gradient wash when current). On tablet through compact desktop (`768–1199px`), proportional flex sizing (`flex: 1 0 auto`) paired with fluid Archivo scaling (`clamp(10px, 0.48vw + 6.3px, 12px)`) ensures all sections fit cleanly on one row without line wrapping or mid-word clipping; from `1200px` upward, equal grid tracks (`repeat(N, minmax(0, 1fr))`) render at `>=12px`.
- **`<768px` (`M-C`):** full-bleed constant-height sticky bar (`width: 100%`, zero horizontal gutter leaks), `<div class="idx__field">` (`display: block`) with a right-inside downward caret, `min-height: 44px` `0px` `<select>` carrying a `3px` left `--color-brand-purple` accent and **UPPERCASE** `"NN · LABEL"` typography (`0.8rem`, weight `600`, letter-spacing `0.08em`, matching Design System uppercase controls), compact `<=420px` CTA proportions, `.idx-eb` hidden accessibly as `.sr-only`, and **zero** duplicate secondary scroll-progress bars (relying solely on the global `3px` `#progressFill`).
- **Optional trailing `CTA-D` slot (`.idx--has-cta` + `.idx__cta`):** allowed on conversion-funnel pages with `N <= 5` index entries; `>=768px` cells stretch across the full available track up to a `0.875rem` gap before the focal `9999px` capsule (`0` dead middle space).
- **Lifecycle:** Entry `0` renders pre-lit (`aria-current="true"`) above the fold; an auto-inserted `0px` flow sentinel (`[data-idx-sentinel]`) drives `.is-stuck` and navbar-hide mirroring (`html.idx-nav-off`); `--idx-h` sets `html.has-idx` `scroll-padding-top`; and `[data-idx-end]` (or `[data-brief-end]`) folds `.idx.is-done` smoothly before closing bands or `<footer>`.

**Why.** Independent page variants produced a broken left-floating mobile caret on Work Briefs, non-sticky `<768px` scrolling and `388px` `scroll-padding-top` on Design System, `9px` micro-text at `768–1199px`, `1.02:1` invisible resting cell boxes, and `9999px` pill tabs competing with `CTA-D` actions on Services. Standardizing one responsive architectural chassis prevents future drift and preserves visual consistency across upcoming brief and service releases.

**How to apply.** Use `<nav class="idx" data-idx>` (plus `.idx--has-cta` when a trailing focal CTA is present) with `<div class="idx__field">` and `[data-idx-end]`, keep `--idx-*` and `--surface-*` tokens compatible with Work Briefs' inline `:root` subset, and verify sticky positioning, single-line no-clip desktop/tablet cells (`>=12px` at `>=1200px`), `44px` uppercase `<768px` picker typography, full-bleed mobile geometry, and `0` duplicate progress bars in `tools/regress.mjs`.

