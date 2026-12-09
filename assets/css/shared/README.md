# assets/css/shared/

Components that appear on more than one page. Each file says in its first comment what it styles and which pages link it.

| File | Who it's for |
|---|---|
| [`nav.css`](nav.css) | The navigation bar (hover-animated prism beaker + single-line `JD·SAIRE AI LAB` wordmark, shared `<svg class="nav__defs">` gradients, Briefs menu, Résumé, History and Design System, `T1` square-cap/miter-join theme and language controls, `C1` kinetic Contact call) and the phone menu (9 faceted prism icons with active-only `.is-current` open-state motion). Every page |
| [`dropdown.css`](dropdown.css) | The site's one dropdown (**SR-7** for `>768` navbar overlays): seamless `1px` hairline grid (`0` outer padding, `0px` corners), neutral `--surface-raised` step + `2px` top purple rule + solid purple tag chip on hover, and compact hairline panels (theme, language, Feedback page picker). Every page |
| [`footer.css`](footer.css) | The footer: the closing statement, the closing call with `C1` kinetic chevron and contacts, and the sitemap (`History`, `Résumé`, `Contact`, `Feedback`, `Design System`, Briefs). Every page |
| [`legal.css`](legal.css) | The footer's legal row (`©` + `v1.6.0` release version colophon + legal items) and the site's one overlay (terms, license, privacy policy, privacy choices with `C1` chevrons including `html .ctaset .cta__icon`), and links inside a sentence. Every page |
| [`cta.css`](cta.css) | The site's one call to action: a bold label beside a purple square holding `C1` kinetic mitered chevrons and diagonal hover sheen. Main, History, Résumé, Contact and Feedback; the four briefs keep inline structural copy overridden via `legal.css` |
| [`progress.css`](progress.css) | The scroll progress bar at the top. Every page |
| [`decoration.css`](decoration.css) | The decoration patterns, governed by [`../../../docs/v3/organisms/decoration-system.spec.md`](../../../docs/v3/organisms/decoration-system.spec.md). Every page |
| [`relay.css`](relay.css) | The relay organism: Brief 03's handoff tracks and one-row relays, and the phone schedule timeline of Briefs 01, 02 and 04. All four briefs |
| [`brief-charts.css`](brief-charts.css) | The briefs' charts, card scrollers and read-time switch. Briefs 01, 02 and 04 |
| [`dashboard.css`](dashboard.css) | The dashboard organism: "The figures", the figures, "What it means" and the insights, opening and closing with the same space. History and Briefs 01, 02 and 04 |
| [`editorial.css`](editorial.css) | The site's one editorial standard: eyebrow, heading (Main's headline) and lede, their spacing, and where they centre. Main, History, Contact and all four briefs |
| [`display.css`](display.css) | The display opening: pulsing label, display title in Main's hero grammar, purple subline. History's arcs and the Contact page |
| [`brief-index.css`](brief-index.css) | The sticky index under a brief's hero (buttons from 768, a select below) and the closing rule that ends a brief. All four briefs |
| [`brief-ending.css`](brief-ending.css) | How a brief ends: the Keep exploring carousel. All four briefs |
| [`carousel.css`](carousel.css) | The slide carousel: Act 03 in all four briefs, Keep exploring at their end, and History's two manifestos, with its illustration tag and per-slide `C1` call to action from 768. The offset follows the layout through a resize. All four briefs and History |
| [`carousel-phone.css`](carousel-phone.css) | One phone carousel style below 768, for Main's capabilities carousel and the briefs' Act 03. Main and all four briefs |
| [`bridge.css`](bridge.css) | The portrait-and-heading bridge. Main and History |
| [`net.css`](net.css) | The stakeholder network: canvas rings and node card from 768, ring list and bottom sheet below. Brief 03 (Act 02) and the Design System page |
| [`ticker.css`](ticker.css) | The credentials ticker. Main |
| [`channels.css`](channels.css) | A row of outbound links, each an icon and a label. Linked by Contact, Feedback and History |
| [`page-hero.css`](page-hero.css) | The hero and section basics of the dedicated pages. History and Contact |
| [`section-extras.css`](section-extras.css) | Shared section details, including the illustration tag and the imagery caption under Main's images. Main, History and Contact |
| [`designops-variant.css`](designops-variant.css) | The capabilities, evolution and track-record variants. Main, History and Contact |

Styles only one page uses go in [`../pages/`](../pages/README.md).
