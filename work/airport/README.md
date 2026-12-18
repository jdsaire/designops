# work/airport/

Brief 03 · TUUA Transfer, served at `/work/airport/` (canonical Spanish root; `/en/work/airport/` and `/es/work/airport/` are compiled by [`../../tools/locales.py`](../../tools/locales.py)). It links the shared chrome (navigation, footer, progress bar, decoration), its relay tracks (`relay.css`), the stakeholder network of Act 02 (`shared/net.css`, `core/net.js`, strings in `assets/i18n/briefs/net`), the Editorial Brief chassis (`shared/brief-chassis.css`), and the compact dashboard organism (`shared/dashboard.css`) from [`../../assets/`](../../assets/README.md).

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Canonical Spanish template for the brief: markup, inline styles (`.flow-mob`, `.cmp-tbl`, `.provenance`), scripts, and JSON-LD (`Article` + `FAQPage`) |
| [`i18n/`](i18n/) | Bilingual Spanish and English dictionaries (`251` keys each, matching DOM order), layered over [`../../assets/i18n/briefs/`](../../assets/i18n/briefs/) |
| [`../../assets/img/briefs/airport/`](../../assets/img/briefs/airport/) | Five `SR-5` `3:2` dark-editorial WebP pairs (`480w` and `800w`) for the Act 03 carousel, replacing the retired `img/*.svg` placeholders |

Its Act 03 carousel takes its styles from [`../../assets/css/shared/carousel.css`](../../assets/css/shared/carousel.css) and, below 768, [`carousel-phone.css`](../../assets/css/shared/carousel-phone.css), and its behaviour from [`../../assets/js/core/carousel.js`](../../assets/js/core/carousel.js).

The other briefs are in [`../`](../README.md).
