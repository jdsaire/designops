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

**Scope.** `tools/imagery.py` checks the rasters under `assets/img/work/` and `assets/img/services/`: each listed, within its budget and width, and labelled on the page that shows it. The link-preview cards in `assets/img/og/`, the Résumé portrait and the credential badges are real captures or brand renders, not round imagery; they sit outside the check and carry no label (V120-Q5).

**Why.** PR #46 brought the first AI-generated images to Main. A manifest that names each file, its budget and its label is what keeps a later change from swapping an image without a round, or showing it without saying what it is.

**How to apply.** Run `python3 tools/imagery.py` after any change under `assets/img/work/` or `assets/img/services/`; it ends `failures: 0`.

---

## SR-6 · Design System section headings are a single highlighted word

**In force from:** v1.6.0 (PR #90, visual polish pass), 8 Dec 2026.

Every `.ds-sec .ds-hero` display heading on [`design-system/index.html`](../../design-system/index.html) must be a **single word** in both English and Spanish, wrapped completely in `<em>...</em>` (including its trailing period) so the full heading carries the solid `--color-brand-purple` block matching `MEMORABILITY.`. Any section added in the future must follow this one-word purple-block rule (`Identity.` / `Legibility.` / `Contrast.` / `Memorability.` / `Scalability.` / `Universality.`): descriptive specifics removed from the heading (such as the `Archivo (Sans Serif)` typeface family) belong in an explicit `.ds-kv` specification subsection inside that section (e.g., `Typeface -> Weights -> Scale` in `02 · Typography`).

**Why.** Mixed two-word phrases where only one word receives the purple highlight box create inconsistent visual weight across sections, especially when translated between English and Spanish word orders. Locking every section display title to a single purple-blocked word keeps every section head symmetric across languages and breakpoints.

**How to apply.** Verify in `tools/regress.mjs` that every `.ds-sec .ds-hero` text in both ES and EN contains no whitespace and equals its inner `em` text.

---

## SR-7 · Desktop (>768) navbar dropdown overlays use seamless 1px hairline grids and chip hover states

**In force from:** v1.6.0 (PR #90, visual polish pass), 8 Dec 2026.

Every desktop/tablet (`>768`) navbar overlay panel (`.nav__menu` in [`assets/css/shared/dropdown.css`](../../assets/css/shared/dropdown.css)) must use a **seamless `1px` hairline grid**: `0` outer padding, `0px` crisp corners (`border-radius: 0`), `1px` `--border-hairline` cell dividers (`gap: 1px; background: var(--border-hairline)`), and compact symmetrical internal cell padding. Hover and keyboard focus highlights inside the overlay must lift the cell cleanly to `--surface-raised` with a `2px` top `--color-brand-purple` rule (`box-shadow: inset 0 2px 0 var(--color-brand-purple)`) and fill its metadata tag as a sharp brand-purple chip (`--color-brand-purple` background, `--color-on-brand` ink) — never translucent purple background washes or blurred square borders.

**Why.** Double container-plus-card padding produced dead outer margins around the icon grid, and translucent purple card washes read as unfocused rectangular blurs on both dark and light panels. Crisp hairline cells paired with an elevated surface step and high-contrast category chip preserve sharp architectural geometry across themes and govern all future `>768` navbar overlays.

**How to apply.** Keep `.nav__menu` outer padding at `0` and `border-radius` at `0` in `shared/dropdown.css`, keep `.ds-hover` in `design-system.css` aligned with `.nav__card:hover`, and verify computed geometry and tag-chip colors in `tools/regress.mjs`.
