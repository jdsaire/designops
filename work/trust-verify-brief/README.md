# work/trust-verify-brief/

Brief 02 · Trust & Verify, served at `/work/trust-verify-brief/`: "Fighting fraudulent payments" The page is self-contained, with its styles and scripts inline; it links the shared chrome (navigation, footer, progress bar, decoration) from [`../../assets/`](../../assets/README.md).

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Anyone changing the brief: markup, inline styles and scripts, in one file |
| [`i18n/`](i18n/) | Anyone changing the brief's copy: its own English and Spanish dictionaries, same keys in both, on top of the briefs' shared layer in [`../../assets/i18n/briefs/`](../../assets/i18n/briefs/) |
| [`img/`](img/) | The compressed payment-confirmation capture (`yape-receipt.jpg`, `800×1216`, `111.6 KiB`, `4:4:4` progressive JPEG with stripped EXIF under the `<= 120 KiB` brief raster budget) and the three storyboard illustrations of Act 03 · The Solution (SVG) |
| [`docs/`](docs/README.md) | The brief's first copy record and site specification, kept as history |

Its charts and dashboard panel take their styles from [`../../assets/css/shared/brief-charts.css`](../../assets/css/shared/brief-charts.css). Its Act 03 carousel takes its styles from [`../../assets/css/shared/carousel.css`](../../assets/css/shared/carousel.css) and, below 768, [`carousel-phone.css`](../../assets/css/shared/carousel-phone.css), and its behaviour from [`../../assets/js/core/carousel.js`](../../assets/js/core/carousel.js).

The other briefs are in [`../`](../README.md).
