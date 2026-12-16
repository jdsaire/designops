# assets/js/pages/services/

Shared JavaScript modules for `/services/<track>/` pages (`data-nav-depth="2"`). Each page supplies its own dictionary path via `<html data-i18n-page="services/<track>/i18n/<name>">` so all Services tracks share a single module bundle.

| File | Purpose |
|---|---|
| [`main.js`](main.js) | Initializes `i18n`, `theme`, `progress`, `navchrome`, `legal`, `slogan`, `decoration`, and `funnel` using `<html data-i18n-page>` |
| [`funnel.js`](funnel.js) | Track-agnostic interactive conversion funnel runtime: `nav[data-srv-funnel]` sticky scrollspy & mobile `<select>`, `[data-srv-story]` 3-scene storyboard controller, `[data-srv-relay]` 4-stage Work Brief 03 relay controller (click/hover/keyboard), `[data-srv-proof-reel]` mobile swipe pagination controller, and `initRevealPanels()` (`<=1023px` native `<details>` inline accordion / `>=1024px` Work Brief 03 Act 01 non-blocking `#srvPanel` right drawer) |
