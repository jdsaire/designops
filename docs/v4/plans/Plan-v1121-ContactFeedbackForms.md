# Plan — `v1.12.1` Contact & Feedback Forms Alignment (`#132`)

- **Branch:** `chore/v1121-contact-feedback-forms` (from `origin/main` @ `89c1831`, `v1.12.0`)
- **Issue:** `Closes #132`
- **Dependencies:** Inherits `.pagehero--compact` and `3px` `.hero-rail-sub` tokens shipped in PR `#133` (`v1.12.0`, `#122` closed).

## Scope
1. **`/contact/` form & alias:** Remove `<option value="web-architect">` from the visible `#engagementType` dropdown (no waitlist messaging; options `01 · FDE`, `02 · AI Educator`, `03 · General Inquiry` / `Consulta general`), alias legacy `?service=web-architect` query links (including untouched Brief `04`) to `other` in [`assets/js/pages/contact/contact.js`](../../../assets/js/pages/contact/contact.js), and add optional `Organization / Institution` (`autocomplete="organization"`) + `Target timeline` (`immediate`, `1-3-months`, `exploring`) fields in a balanced full-width desktop row (`.form-row--optional`).
2. **`/feedback/` form & Spanish copy:** Add `forward-deployed-engineer`, `ai-educator` (via `[data-nav-page="..."]` icon cloning), and `feedback` (inline stroke icon reusing global `nav_feedback`) to `#reportPage` while excluding `ai-web-architect`. Polish formal `usted` ES copy (`enlace roto`, `ENVÍE UN REPORTE.`, `Seleccione una página`).
3. **Privacy disclosure sync (Ley 29733):** Update `privacy_s2_x` in [`assets/i18n/en.json`](../../../assets/i18n/en.json), [`assets/i18n/es.json`](../../../assets/i18n/es.json), and the `#legalPrivacy` fallback line in all `12` root HTML templates, then recompile `/en/` via `python3 tools/locales.py --write`.
4. **Legacy CSS cleanup:** Remove retired `pagehero--contact` / `pagehero--report` classes from HTML, delete unused `.pagehero--contact` rules in [`assets/css/pages/contact/contact.css`](../../../assets/css/pages/contact/contact.css), and delete unreferenced `.ah-sub .bridge__heading` rules in [`assets/css/shared/display.css`](../../../assets/css/shared/display.css).
5. **Verification & release:** Update [`tools/regress.mjs`](../../../tools/regress.mjs) assertions, [`DICTIONARIES.md`](../../../DICTIONARIES.md) (`2,044` keys), [`README.md`](../../../README.md), and [`CHANGELOG.md`](../../../CHANGELOG.md), bump `v1.12.1` via `tools/release.py --bump v1.12.1`, pass all `9` Python gates + `48/48` Chromium checks, and preserve `SR-2` CSP hashes and sole-author identity.
