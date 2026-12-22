# FAQ System Specification (`faq-system.spec.md`)

| | |
|---|---|
| **Status** | Active · introduced in `v1.14.0` (`#89`) |
| **Shared stylesheet** | [`../../../assets/css/shared/faq.css`](../../../assets/css/shared/faq.css) |
| **Shared runtime** | [`../../../assets/js/core/faq.js`](../../../assets/js/core/faq.js) |
| **Reference specimen** | [`../../../design-system/index.html`](../../../design-system/index.html) (`#ds-faq`) |
| **Visual grammar** | Editorial Stop Band (`.faq-head`) + Sharp `0px` Architectural Ledger (`.faq-ledger`) |

---

## 1. Anatomy

1. **Section wrapper (`.faq-section[data-faq-section]`):** Full-width container anchored by a `1px solid var(--border-hairline)` top divider and responsive vertical padding (`clamp(2rem, 3.8vw, 3rem)`).
2. **Editorial Stop Band (`.faq-head`):**
   - Left block (`.faq-head__main`): numbered `.section__eyebrow` above a semantic `<h2>` or `<h3>` headline (`.faq-head__title`).
   - Right utility strip (`.faq-head__meta`): tabular item count (`.faq-head__count`) paired with a `>=44px` sharp `0px` Expand all / Collapse all toggle button (`.faq-head__toggle[data-faq-toggle-all]`).
   - Toggle button carries two localized `<span>` children (`[data-faq-lbl-expand]` and `[data-faq-lbl-collapse][hidden]`) so both Spanish and English labels compile statically without runtime string maps.
3. **Flush Architectural Ledger (`.faq-ledger[data-faq-ledger]`):**
   - Stacked `<details class="faq-ledger__item">` rows separated by `1px solid var(--border-hairline)` (zero outer gaps, `border-radius: 0`).
   - Three-zone `<summary class="faq-ledger__q">` grid:
     1. Tabular index (`01`, `02`, … in monospace `var(--color-purple-light)`).
     2. Main column (`.faq-ledger__main`): sharp `0px` uppercase topic tag (`.faq-ledger__topic`, retiring legacy `9999px` rounded tags) + question text (`.faq-ledger__q-text`).
     3. Geometric `+ / −` morphing icon (`.faq-ledger__icon`, rotated CSS pseudo-elements).
   - Active left rail (`box-shadow: inset 3px 0 0 var(--color-brand-purple)`) on `:hover`, `[open]`, and `:focus-within`.
   - Answer container (`.faq-ledger__body > p.faq-ledger__a`) with subtle full-width inner hairline rule and `opacity`/`transform` reveal (`animation: none` under `prefers-reduced-motion: reduce`).

---

## 2. Accessibility & Structured-Data Parity

- **Touch targets:** `<summary>` rows enforce `min-height: 58px`; toggle button enforces `min-height: 44px`.
- **Keyboard focus:** Crisp `2px solid var(--color-brand-purple)` focus-visible outline on both summary rows and toggle button.
- **Contrast:** Dark and Light themes read strictly from global tokens (`--surface-card`, `--surface-raised`, `--border-hairline`, `--color-brand-white`, `--color-text-muted`, `--color-purple-light` / `#6F00BF` Light topic label).
- **Reduced motion:** All transitions and reveal animations halt immediately under `@media (prefers-reduced-motion: reduce)`.
- **`FAQPage` JSON-LD 1:1 rule:** Every `<details>` item's visible `.faq-ledger__q-text` and `.faq-ledger__a` must match its compiled `FAQPage.mainEntity` entry character-for-character in both ES and EN (`tools/locales.py` generates both trees from the page's JSON dictionary).

---

## 3. Rollout Contract (Follow-Up Migration PR)

Live pages currently carrying legacy `.brief-faq` or `.srv-faq-*` markup migrate onto `shared/faq.css` + `core/faq.js` in the companion follow-up PR:

| Route | Legacy Wrapper / Heading | Target Promotion |
|---|---|---|
| `/work/accreditapass/` | `<p class="convert__nextlabel" id="faqH">` + `.brief-faq` | `.faq-head` (`<h3>`) + `.faq-ledger` |
| `/work/trust-verify-brief/` | `.brief-faq-wrap` + `<h3 class="brief-faq__h">` + `.brief-faq` | `.faq-head` (`<h3>`) + `.faq-ledger` |
| `/work/airport/` | `.subeyebrow` + `.brief-faq` | `.faq-head` (`<h3>`) + `.faq-ledger` |
| `/work/portfolio-evolution/` | `.faq-block` + bare eyebrow + `.brief-faq` | `.faq-head` (`<h3>`) + `.faq-ledger` |
| `/services/forward-deployed-engineer/` | `.srv-faq-list` / `.srv-faq-*` | `.faq-head` (`<h2>`) + `.faq-ledger` (retire `.srv-faq-*` CSS) |
| `/services/ai-educator/` | `.srv-faq-list` / `.srv-faq-*` | `.faq-head` (`<h2>`) + `.faq-ledger` (retire `.srv-faq-*` CSS) |
