# Completion Report — `v1.12.1` Contact & Feedback Forms Alignment (`#132`)

- **Branch:** `chore/v1121-contact-feedback-forms` (off `main` @ `89c1831`, `v1.12.0`)
- **Issue:** `Closes #132`
- **Release:** `v1.12.1` (`21 Dec 2026`)
- **Dictionaries:** `15` EN/ES pairs, `2,044` keys total (`contact`: `30` -> `36`, `0` parity/order/orphan issues)

## Changes Shipped
1. **`/contact/` (`contact/index.html`, `contact/i18n/contact.{en,es}.json`, `assets/js/pages/contact/contact.js`):**
   - Removed `<option value="web-architect">` from `#engagementType` (zero waitlist messaging); visible options are `01 · Forward Deployed Engineer`, `02 · AI Educator` (`Docente en IA`), and `03 · General Inquiry` (`Consulta general`).
   - Added `SERVICE_ALIASES = { 'web-architect': 'other' }` in `contact.js` so legacy `?service=web-architect` links (including untouched Brief `04`) pre-select `other`.
   - Added optional `Organization / Institution` (`#contactOrg`, `autocomplete="organization"`) and `Target timeline` (`#contactTimeline`, values `immediate`, `1-3-months`, `exploring`) inside `.form-row.form-row--optional`, pixel-aligned across both desktop columns (`x: 102/741, w: 596`).
   - Kept Web3Forms `action`, `access_key`, `botcheck`, `48`-hour reply promise, and `SR-2` CSP hashes intact.
2. **`/feedback/` (`feedback/index.html`, `feedback/i18n/feedback.es.json`):**
   - Added `forward-deployed-engineer`, `ai-educator` (cloned via `[data-nav-page="..."]`), and `feedback` (inline `24×24` stroke icon reusing global `nav_feedback`) to `#reportPage`, excluding `ai-web-architect`.
   - Polished formal `usted` ES copy (`enlace roto`, `ENVÍE UN REPORTE.`, `Seleccione una página`).
   - Noted pre-existing selector mismatch on `resume`, `history`, and `design-system` options (`data-icon='.nav__overlay-link[...]'` vs `.nav__overlay-subitem`); left untouched outside PR scope.
3. **Privacy disclosure sync (Ley 29733):** Updated `privacy_s2_x` in `assets/i18n/{en,es}.json` and all `12` root HTML `#legalPrivacy` fallback lines to disclose `Organization / Institution` and `Target timeline`, recompiled into all `12` `/en/` mirrors via `tools/locales.py --write`.
4. **Legacy CSS cleanup:** Removed `pagehero--contact` / `pagehero--report` classes from HTML, deleted unused `.pagehero--contact` rules in `assets/css/pages/contact/contact.css`, and deleted unreferenced `.ah-sub .bridge__heading` rules in `assets/css/shared/display.css`.

## Verification
- Spanish copy linter (`designops-copy-es`): `contact.es.json` (`36` keys, `violations: []`), `feedback.es.json` (`40` keys, `violations: []`).
- `9` Python gates: `authorship.py`, `parity.py`, `order.py --strict`, `orphans.py`, `links.py`, `imagery.py`, `locales.py --check`, `release.py --check`, `readme.py --check` (`0` failures).
- Headless Chromium (`tools/regress.mjs`): `48/48` cells passed (`0` failures), including updated `/contact/` option + optional-field assertions, `?service=web-architect` -> `other` alias check, and `/feedback/` `#reportPage` route assertions.
- Visual review: desktop ES/EN (`1440×900`) and mobile ES/EN (`390×844`) verified cleanly, including `column-gap` alignment fix on `.form-row--optional`.
