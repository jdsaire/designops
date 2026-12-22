# Plan — `v1.14.0` · Design System v2 & Formal FAQ Spec (Issue `#89`)

| | |
|---|---|
| **Release** | `v1.14.0` (`feat/v1140-design-system-v2`) |
| **Issue** | `Closes #89` (follow-up Icebox `#142` for site-wide editorial head standardization) |
| **Scope** | `/design-system/`, compiled `/en/design-system/`, `assets/css/shared/faq.css`, `assets/js/core/faq.js`, `docs/v4/organisms/faq-system.spec.md`, evolved `SR-6` in `docs/v4/STANDING-RULES.md`, `tools/locales.py` JSON-LD support, `tools/regress.mjs` assertions |
| **Out of Scope** | Work Briefs `01–04`, Services `FDE/Educator`, `/contact/`, `/feedback/`, Draft PR `#109`, Wave 2C/2D (`#136`, `#137`, `#106`), Wave 4 (`#82`, `#71`, `#70`), binary PDF CVs |

## Key Deliverables

1. **8-Section Design System v2 (`01–08`):** Refreshed `01–06` editorial heads and rebuilt `#ds-idx-chassis` to match the live solid `#A100FF` `SR-8` sticky index bar (`flex: 1 1 0`, active `rgba(0,0,0,0.38)` + `3px` white bottom rail, trailing `#FFFFFF` Listen capsule). Added **`07 · Patterns`** (4 Hero Archetypes with desktop-only WebP scrims, non-submitting `/contact/` proof replica with `SERVICE_ALIASES`, static two-layer audio components with `0` `<audio>` tags) and **`08 · Editorial`** (value & proof block, descriptive cross-case anchors, 2×2 WebP budget grid, structured reading sequence with stacked mobile comparison table, provenance strip, inline action, and standardized FAQ ledger).
2. **Formal FAQ Ledger Specification:** Added `docs/v4/organisms/faq-system.spec.md`, `assets/css/shared/faq.css`, and `assets/js/core/faq.js` (Editorial Stop Band + flush sharp `0px` ledger + localized `Expand all / Collapse all` toggle). Follow-up PR migrates Briefs `01–04` and Services `FDE/Educator`.
3. **Evolved `SR-6` Editorial Head Grammar:** Bold `700` sentence-case H2s (`max-width: 28ch`, `1–2` lines desktop), Variant A `#A100FF` italic concept `<em>` emphasis (`box-decoration-break: clone`), and `3px` `#A100FF` rail solid-ink ledes (`weight: 400`, `48rem` max-width, `1` line desktop) with zero eyebrow/heading/lede redundancy and Peru/LATAM Spanish voice locks.
4. **JSON-LD & Static Checks:** Extended `tools/locales.py` `localize_jsonld()` for `/design-system/` `BreadcrumbList`, `CreativeWork`, and `FAQPage` (4 real engineering Q&As synced 1:1 with visible DOM). Updated `tools/regress.mjs` assertions accordingly (`idxCount === 8`, `heroes.length === 8`, `audioTags === 0`, `formActions === 0`, `faqItems === 4`, JSON-LD 6-node parity).
