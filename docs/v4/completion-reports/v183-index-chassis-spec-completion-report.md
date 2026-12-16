# Completion report · v1.8.3 · Standardized Index Chassis (`nav[data-idx]`) & SR-8 Spec

**Branch:** `feat/v183-index-chassis-spec` on `78430e2` · **Author:** jdsaire · **Issue:** Partial [#89](https://github.com/jdsaire/designops/issues/89) · **Merge:** manual (pending review) · **Plan:** [`Plan-v183-IndexChassisSpec.md`](../plans/Plan-v183-IndexChassisSpec.md)

## What a reader now sees

- **Single unified Index Chassis across all `7` live index pages (`D1`–`D6`, `SR-8`):** Retired `3` divergent index behaviors across the `4` Work Briefs, `2` live Services tracks (`/services/forward-deployed-engineer/`, `/services/ai-educator/`), and `/design-system/` in favor of one shared responsive component in [`assets/css/shared/brief-index.css`](../../../assets/css/shared/brief-index.css) and [`assets/js/core/brief-index.js`](../../../assets/js/core/brief-index.js).
- **`>=768px` Full-width Sticky `D-A` Architectural Grid:** Every desktop/tablet page—now including `/design-system/` after retiring its 2-column `.ds-docs` left sidebar—renders a full-width sticky top bar below `.nav` (`top: var(--nav-height)`, shifting to `0` on `html.idx-nav-off`). Compartments use `0px` corners, `1px` `--border-hairline` seams, `NN ·` over single-line `UPPERCASE` labels, `--surface-sunken` rest, `--surface-raised` + `2px` `#A100FF` hover/focus, and `3px` left `#A100FF` + gradient active state. On `768–1199px`, proportional flex compartments (`flex: 1 0 auto`) with fluid Archivo scaling (`clamp(10px, 0.48vw + 6.3px, 12px)`) ensure all sections fit cleanly on one row without 2-line wrapping or horizontal clipping; from `1200px` upward, equal grid tracks render at `>=12px`.
- **Optional Trailing `CTA-D` Slot (`.idx--has-cta` + `.idx__cta`):** Both live Services pages now migrate from `.srv-funnel` pills onto the shared chassis with `CTA-D` trailing `capsule-cta--focal`, zero dead middle track, `0px` compartment pills, and `0` duplicate secondary progress bars.
- **`<768px` Full-bleed `M-C` Picker Bar:** Fixed the broken left-floating `▾` caret across all `4` Work Briefs and Design System by changing `<span class="idx__field">` to block-level `<div class="idx__field">`, restored `<768px` stickiness on `/design-system/`, unified full-bleed viewport width (`margin: 0; width: 100%`) with a `3px` `#A100FF` left accent rail on the `>=44px` `<select>` styled in **UPPERCASE** `"NN · LABEL"` typography (`0.8rem`, `fw-semibold`, `0.08em` tracking matching Design System controls), compact `<=420px` proportions alongside trailing `CTA-D` at `360px`, visually `.sr-only` `.idx-eb`, and removed `.idx__line` / `.srv-funnel__progress` in favor of the global `3px` `#progressFill` top indicator.
- **Reliable Anchor Scrollspy & Lifecycle:** Pre-lights item `0` (`aria-current="true"`) on load, syncs `--idx-h` dynamically into `html.has-idx { scroll-padding-top }` (eliminating Design System's `274–388px` sidebar leakage), and folds cleanly (`is-done`) at `[data-idx-end]` before closing conversion cards and `<footer>`.
- **Live Design System Specimen (`05 · Atomic Design` `#ds-idx-chassis`):** Added bilingual EN/ES live Dark/Light specimen cards (`Default`, `Hover`, `Current`, `Focus-Visible`, `<768px` `M-C` picker + `CTA-D` preview) and a `5`-row `.ds-kv` specification table inside [`design-system/index.html`](../../../design-system/index.html) (`15` new EN/ES dictionary keys, `1,639` total per language).

## Delivered Scope

| Surface | Files Touched | Change Summary |
|---|---|---|
| Shared Index Chassis | [`brief-index.css`](../../../assets/css/shared/brief-index.css), [`brief-index.js`](../../../assets/js/core/brief-index.js) | `SR-8` engine (`D-A + T-1` >=768px, `M-C` <768px, inline-safe tokens, item-0 pre-light, `[data-idx-end]`) |
| Live Services (`2` pages) | [`service.css`](../../../assets/css/pages/services/service.css), [`funnel.js`](../../../assets/js/pages/services/funnel.js), [`main.js`](../../../assets/js/pages/services/main.js), FDE & AI Educator HTML | Removed duplicate `.srv-funnel*` code; wired `nav.idx.idx--has-cta` + `data-idx-end` |
| Design System (`1` page) | [`design-system.css`](../../../assets/css/pages/design-system/design-system.css), [`design-system/index.html`](../../../design-system/index.html), `design-system.{en,es}.json` | Retired left sidebar -> full-width top bar; added `#ds-idx-chassis` (`+15` keys) |
| Work Briefs (`4` pages) | [`accreditapass`](../../../work/accreditapass/index.html), [`trust-verify-brief`](../../../work/trust-verify-brief/index.html), [`airport`](../../../work/airport/index.html), [`portfolio-evolution`](../../../work/portfolio-evolution/index.html) | `div.idx__field`, removed `.idx__line`, added `data-idx-end` (`SR-2`/`SR-3` intact) |
| Cache-Bust & Governance | All `12` canonical HTML pages, [`STANDING-RULES.md`](../STANDING-RULES.md), [`tools/regress.mjs`](../../../tools/regress.mjs) | `v1.8.3` asset/footer parity, `SR-8` rule, 7-page Index Chassis CI checks |

## Checks

- **Headless Chrome `48`-cell matrix (`NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --out /tmp/regress-out --screenshots all`):** `12` canonical pages × `4` modes (`desktop-es-dark`, `desktop-en-light`, `mobile-es-dark`, `mobile-en-light`) = `48/48` passed (`0` failures), including `#ds-idx-chassis` (`2` live cards, `5` `.ds-kv` rows) and cross-page `SR-8` checks across all `7` index routes (`0` duplicate bars, `--idx-h` in bounds, item `0` pre-lit, sticky on scroll, `>=12px` links, `0px` cell radius, `>=44px` controls, `div.idx__field`, `3px` left `#A100FF` mobile rail).
- **Repository Python gates:** `tools/authorship.py`, `tools/parity.py`, `tools/links.py`, `tools/orphans.py`, `tools/imagery.py` (`failures: 0`), and `tools/order.py --strict` (`out of place: 0`).
- **Content policy ([`STANDING-RULES.md`](../STANDING-RULES.md)):** Every inline `<script>` and `<style>` SHA-256 hash across all `12` canonical HTML pages matches `origin/main` byte-for-byte (`HTMLParser` verified).

## Dictionaries & Read Time (`SR-3`)

Added `15` bilingual EN/ES keys in `design-system.{en,es}.json` (`1,624 -> 1,639` keys per language across `16` pairs, `0` parity/order/orphan failures). Zero Work Brief act copy changed (`SR-3` measured read times preserved).

## Documentation touched (`SR-4`)

- [`docs/v4/STANDING-RULES.md`](../STANDING-RULES.md): Added `SR-8 · Page index chassis (nav[data-idx])`.
- [`DICTIONARIES.md`](../../../DICTIONARIES.md): Synced `design-system` (`103 -> 118` keys) and total (`1,624 -> 1,639` keys).
- [`assets/css/shared/README.md`](../../../assets/css/shared/README.md), [`assets/js/core/README.md`](../../../assets/js/core/README.md), [`assets/css/pages/services/README.md`](../../../assets/css/pages/services/README.md), [`assets/js/pages/services/README.md`](../../../assets/js/pages/services/README.md), [`assets/css/pages/design-system/README.md`](../../../assets/css/pages/design-system/README.md), [`design-system/README.md`](../../../design-system/README.md), and [`tools/README.md`](../../../tools/README.md).
- [`docs/v4/completion-reports/v182-og-images-rollout-completion-report.md`](v182-og-images-rollout-completion-report.md), [`CHANGELOG.md`](../../../CHANGELOG.md), and [`README.md`](../../../README.md): Synced PR `#112` merge (`16 Dec 2026`), added `v1.8.3` release entry, and updated counts (`1,639` keys, `SR-1..SR-8`).
- [`docs/v4/plans/README.md`](../plans/README.md), [`docs/v4/completion-reports/README.md`](README.md), [`Plan-v183-IndexChassisSpec.md`](../plans/Plan-v183-IndexChassisSpec.md), and this completion report.
