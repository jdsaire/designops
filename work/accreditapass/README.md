# work/accreditapass/

Brief 01 · AccreditaPass, a simulated World Cup 2026 press-accreditation companion app, served canonically in Spanish at `/work/accreditapass/` with compiled English mirror at `/en/work/accreditapass/`. It links the shared chrome and the Editorial Brief chassis ([`../../assets/css/shared/brief-chassis.css`](../../assets/css/shared/brief-chassis.css)) from [`../../assets/`](../../assets/README.md).

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Spanish canonical source template: Editorial Brief Hero (`.sim-notice`, 4-metric `.proofstrip`), Act 03 WebP carousel + `.ui-specimen`, localized Gantt (`scheduleOrganism()`), Act 06 `.hlr--story.hlr--3`, Act 07 `.brief-faq` (1:1 `FAQPage` JSON-LD) and `.brief-conv`, neutral `#disclosure` |
| [`i18n/`](i18n/) | Bilingual EN/ES dictionaries (`186` keys each, strict render order) layered on top of [`../../assets/i18n/briefs/`](../../assets/i18n/briefs/) |
| [`img/`](img/) | Localized Light-mode Group H Matches captures (`ui-preview-desktop-{es,en}.webp` `1180×703`, `ui-preview-mobile-{es,en}.webp` `390×920`, EXIF-free, tablet bezel on `>=768px`, frameless on mobile) |

The three Act 03 storyboard photographs live under [`../../assets/img/briefs/accreditapass/`](../../assets/img/briefs/accreditapass/) (`b01-s1-hotel`, `b01-s2-train`, `b01-s3-bracket`, `480w`/`800w` `3:2` WebP pairs governed by `SR-5` in [`../../assets/img/imagery-manifest.json`](../../assets/img/imagery-manifest.json)). The retired `act3-01..03.svg` placeholders were removed in `#77`.

Its Act 06 panel inherits `.hlr--story.hlr--3` from [`../../assets/css/shared/dashboard.css`](../../assets/css/shared/dashboard.css) ([spec](../../docs/v4/organisms/dashboard-organism.spec.md)). Its charts link [`../../assets/css/shared/brief-charts.css`](../../assets/css/shared/brief-charts.css). Its Act 03 carousel links [`../../assets/css/shared/carousel.css`](../../assets/css/shared/carousel.css), [`carousel-phone.css`](../../assets/css/shared/carousel-phone.css), and [`../../assets/js/core/carousel.js`](../../assets/js/core/carousel.js).

The other briefs are in [`../`](../README.md).
