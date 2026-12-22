# assets/js/core/

The modules every page runs. Two of them, `i18n.js` and `paths.js`, decide where every dictionary and link resolves from: they never move.

| File | Who it's for |
|---|---|
| [`i18n.js`](i18n.js) | Anyone changing how a language loads or switches: it merges shared chrome, regional brief layers (via `setPage([...])`), and the page's own dictionary across all `12` canonical routes (`/` ES and `/en/` EN), swapping text, HTML, `alt`, `aria-label`, `<title>`, and `data-i18n-content` `<meta>` tags, and checks [`../../version.json`](../../version.json) (`cache: 'no-store'`) post-load to refresh stale browser HTML caches once (`sessionStorage`-guarded) after deploys |
| [`paths.js`](paths.js) | Anyone adding a page: the one place that knows how deep each page sits below the root (`rootPrefix`) and within the active language tree (`localePrefix`: `/` ES at depths `0`–`2`, `/en/` EN at depths `1`–`3`) |
| [`theme.js`](theme.js) | Anyone changing the dark and light themes |
| [`legal.js`](legal.js) | Anyone changing the site's overlays (terms, license, privacy policy, privacy choices), the "clear my saved preferences" action, or a sentence whose words link or open an overlay |
| [`navchrome.js`](navchrome.js) | Anyone changing the navigation's behaviour: the Work menu, the phone menu, the bar on scroll |
| [`progress.js`](progress.js) | Anyone changing the scroll progress bar |
| [`carousel.js`](carousel.js) | Anyone changing the slide carousel (briefs' Act 03 and Keep exploring, About's manifestos): steps, swipe, count, the slide kept across a reload; it sets the slide index and CSS computes the offset |
| [`brief-index.js`](brief-index.js) | **SR-8** unified page index runtime across Work Briefs, Services, and Design System: pre-lit item `0`, `0px` flow sentinel, uppercase `"NN · LABEL"` `<select>` normalization, horizontal rail overflow sync, dynamic `--idx-h` scroll padding, and `[data-idx-end]` auto-fold |
| [`brief-audio.js`](brief-audio.js) | Two-Layer Deep Dive Audio Player runtime (`#106`, `#134`, `#135`): resolves `assets/audio/briefs/<slug>-{es,en}.mp3` via `rootPrefix`, `preload="metadata"`, leading `SR-8` trigger, scroll whisper pill, persistent bottom mini-player dock (`1x/1.25x/1.5x`, mute, scrub, `(i)` disclosure tooltip, transcript jump, dismiss), conditional recap hiding, optional playlist auto-play-next hook, and `?play=<slug>` support (`SR-1` safe, zero cookies/autoplay) |
| [`faq.js`](faq.js) | Progressive-enhancement Expand all / Collapse all controller for `.faq-section[data-faq-section]` / `.faq-ledger` native `<details>` items with localized hidden EN/ES label spans synced on `toggle` and `i18n:changed` |
| [`net.js`](net.js) | Anyone changing the stakeholder network (Brief 03 Act 02, also on the Design System page): the rings, labels, card, phone sheet and ring list; each page passes its own session store |
| [`decoration.js`](decoration.js) | Anyone changing a decoration pattern; the spec is [`../../../docs/v3/organisms/decoration-system.spec.md`](../../../docs/v3/organisms/decoration-system.spec.md) |
| [`defer-images.js`](defer-images.js) | Anyone adding a heavy image below the fold. An image marked `data-src` / `data-srcset` gets its source when it comes within 600 px, so it never loads with the first paint (Main's posters and capability images) |
