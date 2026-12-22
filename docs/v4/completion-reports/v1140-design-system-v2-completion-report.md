# Completion Report — `v1.14.0` · Design System v2 & Formal FAQ Spec (`#89`)

| | |
|---|---|
| **Release** | `v1.14.0` (22 Dec 2026) |
| **Branch** | `feat/v1140-design-system-v2` (off `210364f`, `v1.13.1`) |
| **Issue** | `Closes #89` · Companion Icebox: `#142` |
| **Assets & Counts** | `15` EN/ES dictionary pairs · `2,245` keys/lang (`design-system`: `295`) · `0` `<audio>` tags on `/design-system/` · `0` new image binaries |

## Summary of Changes

- **Design System v2 (`01–08`):** Expanded `/design-system/` (and compiled `/en/design-system/`) from `6` to `8` sections (`07 · Patterns`, `08 · Editorial`), rebuilt `#ds-idx-chassis` to match the live solid `#A100FF` `SR-8` sticky index bar, added static hero-archetype/form-proof/audio-pattern showcases (zero `<audio>` tags, zero `media-src` CSP widening), and shipped value & proof, descriptive anchor, 2×2 WebP budget, structured reading, stacked mobile comparison table, provenance, inline action, and standardized FAQ ledger specimens.
- **Reusable FAQ Organism:** Shipped `docs/v4/organisms/faq-system.spec.md`, `assets/css/shared/faq.css`, and `assets/js/core/faq.js` (ready for follow-up migration of Briefs `01–04` and Services `FDE/Educator`).
- **Evolved `SR-6` & Non-Redundant EN/ES Copy:** Updated `docs/v4/STANDING-RULES.md` (`SR-6`) to Organism `.section__headline` sentence-case Bold `700` headings with Variant A `#A100FF` italic concept `<em>` and `3px` rail solid-ink ledes (`48rem` max-width, `1` line desktop). Applied Peru/LATAM copy locks across `design-system.{en,es}.json` with zero eyebrow/heading/lede overlap.
- **JSON-LD & Regression Guard:** Added a 6-node `@graph` (`Person`, `WebSite`, `BreadcrumbList`, `CreativeWork`, `WebPage`, `FAQPage`) to `design-system/index.html`, extended `tools/locales.py` `localize_jsonld()`, and updated `tools/regress.mjs` `/design-system/` assertions.
- **Follow-up Icebox Issue:** Opened `#142` to standardize editorial heads site-wide in a future dedicated PR.

## Verification Results

All static gates and the full 48-cell Chromium regression matrix passed on `feat/v1140-design-system-v2` with zero failures:

| Gate | Result |
|---|---|
| `tools/parity.py` | `parity: 0`, `missing: 0`, `shadow: 0`, `fallback: 0` · `failures: 0` |
| `tools/order.py --strict` | `out of place: 0` (all `12` pages) |
| `tools/orphans.py` | `15` dictionaries · `2,245` keys · `orphans: 0` · `failures: 0` |
| `tools/links.py` | `230` Markdown files · `1,534` relative links · `0` broken · `failures: 0` |
| `tools/imagery.py` | `66` manifest WebPs · `14` pages using · `max_crit_img_kb: 41.9` · `failures: 0` |
| `tools/locales.py --check` | `12` root ES + `12` EN + `17` redirect stubs · `41` CSP files verified · `failures: 0` |
| `tools/readme.py --check` | `v1.14.0` · `strict` · `42` CSS · `31` JS · `warnings: 0` · `failures: 0` |
| `tools/release.py --check` | `v1.14.0` · `24` checked pages · `failures: 0` |
| `tools/authorship.py --range origin/main..HEAD` | Sole author `Juan Diego S.` · `failures: 0` (verified post-commit) |
| `tools/regress.mjs` (Chromium 48-cell matrix) | `48 / 48` passed · `failures: 0` · `durationMs: 17834` |

