# history/

The History page, served at `/history/` (`about/` keeps a static redirect stub for legacy bookmarks): two arcs, Lab (since October 2025) and Pre-Lab (up to 2025). Each arc opens on a display slogan and carries a manifesto carousel, its milestones on the S10-B journey and a dashboard of figures (PR #43). The page and its own English and Spanish copy live here; what it shares with other pages lives in [`../assets/`](../assets/README.md).

| File | Who it's for |
|---|---|
| [`index.html`](index.html) | Anyone changing the page's markup. It loads its script from [`../assets/js/pages/about/`](../assets/js/pages/about/README.md) and its own styles from [`../assets/css/pages/about/`](../assets/css/pages/about/README.md) |
| [`i18n/history.en.json`](i18n/history.en.json), [`i18n/history.es.json`](i18n/history.es.json) | Anyone changing History's copy. Same keys in both languages, in page order; the copy comes from the About copy lock with the rulings logged for PR #43 |
| [`img/`](img/README.md) | The six manifesto illustrations |

The portrait, the summary and the CV downloads moved to the [Résumé page](../resume/README.md) in PR #46.
