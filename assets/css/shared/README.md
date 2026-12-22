# assets/css/shared/

Components that appear on more than one page. Each file says in its first comment what it styles and which pages link it.

| File | Who it's for |
|---|---|
| [`nav.css`](nav.css) | The navigation bar (hover-animated prism beaker + single-line `JD·SAIRE AI LAB` wordmark, shared `<svg class="nav__defs">` gradients, Briefs menu, Résumé, History and Design System, `T1` square-cap/miter-join theme and language controls, `C1` kinetic Contact call) and the phone menu (9 faceted prism icons with active-only `.is-current` open-state motion). Every page |
| [`dropdown.css`](dropdown.css) | The site's one dropdown (**SR-7** for `>768` navbar overlays): seamless `1px` hairline grid (`0` outer padding, `0px` corners), neutral `--surface-raised` step + `2px` top purple rule + solid purple tag chip on hover, and compact hairline panels (theme, language, Feedback page picker). Every page |
| [`footer.css`](footer.css) | The footer: the closing statement, Tier-1 focal `.footer__cta` and quieted external `.footer__link` channel rows, and the 3-column sitemap (`Work`, `Profile`, `Forms`). Every page |
| [`legal.css`](legal.css) | The footer's legal row (`©` + release version colophon + legal items) and the site's one overlay (terms, license, privacy policy, privacy choices using `.capsule-cta` actions), and links inside a sentence. Every page |
| [`cta.css`](cta.css) | `CTA-D` compact `9999px` capsule system (`0.78rem` kinetic micro-chevrons): `.capsule-cta`, `.capsule-cta--focal`, `.capsule-cta--media`, `.ctaset` layout, and passive `.cta-status` badges. Linked by every canonical page |
| [`progress.css`](progress.css) | The scroll progress bar at the top. Every page |
| [`decoration.css`](decoration.css) | The decoration patterns, governed by [`../../../docs/v3/organisms/decoration-system.spec.md`](../../../docs/v3/organisms/decoration-system.spec.md). Every page |
| [`relay.css`](relay.css) | The relay organism: Brief 03's handoff tracks and one-row relays, and the phone schedule timeline of Briefs 01, 02 and 04. All four briefs |
| [`brief-charts.css`](brief-charts.css) | The briefs' charts, card scrollers and read-time switch. Briefs 01, 02 and 04 |
| [`brief-chassis.css`](brief-chassis.css) | Editorial Brief archetype chassis (`v1.11.0`): `HERO-3` `3px` deck rail, subtle violet aura, `min-height: auto`, safe `1–2L` EN/ES `H1` clamp, quiet outline `.kw` chips, Dark/Light WCAG AA fixes (`.rolestrip b`, `.reveal__btn`, `.panel__title`, `.fnref`, `.reveal__body a`), and shared blocks (`.sim-notice`, `.proofstrip`, `.ui-specimen`, `.brief-faq`, `.brief-conv`, `.imagery-note`). All four briefs |
| [`brief-audio.css`](brief-audio.css) | Two-Layer Deep Dive Audio Player styles (`#106`, `#134`, `#135`): leading `SR-8` trigger (`.idx__audio-btn`), scroll whisper pill, persistent bottom mini-player dock, `(i)` AI-disclosure tooltip, recap prompt, and collapsible verbatim `<details>` transcript drawer (`0px` tokens, `>=44px` controls, Dark/Light WCAG 2.2 AA, `prefers-reduced-motion`). Active on Briefs `01–04` |
| [`dashboard.css`](dashboard.css) | The dashboard organism & `.hlr--story` Clean Editorial Infographic Boards (`>=768px` `.viz` encodings / `.hlr--3` / `.hlr--4` vs `<768px` `.hl__n` numerals), governed by [`../../../docs/v4/organisms/dashboard-organism.spec.md`](../../../docs/v4/organisms/dashboard-organism.spec.md). History and Briefs 01, 02 and 04 |
| [`editorial.css`](editorial.css) | The site's one editorial standard: eyebrow, heading (Main's headline) and lede, their spacing, and where they centre. Main, History, Contact and all four briefs |
| [`display.css`](display.css) | The display opening: pulsing label, display title in Main's hero grammar, purple subline. History's arcs and the Contact page |
| [`brief-index.css`](brief-index.css) | **SR-8** canonical full-bleed solid `#A100FF` sticky page index under the navbar: equal-width `flex: 1 1 0` cells (`rgba(0,0,0,0.38)` active fill + `3px` bottom `#FFFFFF` rail) with 3-tier font scaling from 768px, borderless white `<select>` + optional trailing `CTA-D` Listen capsule below 768px, hidden `.idx-eb` landmark, and closing `[data-idx-end]` fold. Work Briefs `01–04`, Services tracks, History, and Design System |
| [`faq.css`](faq.css) | Standardized Editorial Stop Band (`.faq-head`) and flush sharp `0px` architectural FAQ ledger (`.faq-ledger`), governed by [`../../../docs/v4/organisms/faq-system.spec.md`](../../../docs/v4/organisms/faq-system.spec.md). Active on Design System (`v1.14.0`) |
| [`brief-ending.css`](brief-ending.css) | How a brief ends: the Keep exploring carousel. All four briefs |
| [`carousel.css`](carousel.css) | The slide carousel: Act 03 in all four briefs, Keep exploring at their end, and History's two manifestos, with its illustration tag and `.dl__cta capsule-cta` spacing from 768. The offset follows the layout through a resize. All four briefs and History |
| [`carousel-phone.css`](carousel-phone.css) | One phone carousel style below 768, for Main's capabilities carousel and the briefs' Act 03. Main and all four briefs |
| [`bridge.css`](bridge.css) | The portrait-and-heading bridge. Main and History |
| [`net.css`](net.css) | The stakeholder network: canvas rings and node card from 768, ring list and bottom sheet below. Brief 03 (Act 02) and the Design System page |
| [`ticker.css`](ticker.css) | The credentials ticker. Main |
| [`channels.css`](channels.css) | A row of outbound links styled with `.capsule-cta`, each an icon and a label. Linked by Contact, Feedback and History |
| [`page-hero.css`](page-hero.css) | The hero and section basics of the dedicated pages. History and Contact |
| [`section-extras.css`](section-extras.css) | Shared section details, including the illustration tag and the imagery caption under Main's images. Main, History and Contact |
| [`designops-variant.css`](designops-variant.css) | The capabilities, evolution and track-record variants. Main, History and Contact |

Styles only one page uses go in [`../pages/`](../pages/README.md).
