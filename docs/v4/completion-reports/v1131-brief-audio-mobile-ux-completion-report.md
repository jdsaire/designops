# Completion Report — `v1.13.1` Brief Audio UX & Mobile Chrome Polish

- **Release:** `v1.13.1`
- **Branch:** `fix/v1131-brief-audio-mobile-ux` (base `origin/main` @ `f5346f2`)
- **Issues:** Partial `#106`, Refs `#134`, Refs `#135`
- **Plan:** [`Plan-v1131-BriefAudioMobileUX.md`](../plans/Plan-v1131-BriefAudioMobileUX.md)
- **Date:** 21 Dec 2026

## Delivered Changes

- **Whisper pill retired:** Removed `[data-audio-whisper]` markup across all 4 Briefs, CSS/JS handlers in [`brief-audio.css`](../../../assets/css/shared/brief-audio.css) and [`brief-audio.js`](../../../assets/js/core/brief-audio.js), and keys `ui_audio_whisper` / `ui_audio_whisper_close` from `assets/i18n/briefs/briefs-ui.{en,es}.json` (`63 -> 61`, site total `2,074 -> 2,072`).
- **Short AI voice disclosure:** Trimmed banner and dock disclosures to `"Resumen en audio creado con voces sintéticas de IA"` (ES) and `"Audio summary created with AI voices"` (EN).
- **Symmetric `50/50` single-CTA banner:** Replaced embedded banner scrub/time/mute controls with a single `.audio-banner__cta` Play/Pause capsule inside a `1fr 1fr` grid (`>=768px`) matching the `#A100FF` hub card (`668.6 × 217.1 px` each on `1440×900`). Only the single bottom mini-player dock carries playback settings.
- **Trailing SR-8 Listen capsule:** Moved `.idx__audio-btn` after `</ol>` in all 4 Briefs so desktop and mobile place it at the far right edge, matching visual and keyboard `Tab` order. On `<768px`, kept `.idx__select`'s `3px` left accent and added a `1px` right divider on `.idx--has-audio .idx__pick`.
- **Single bottom `3px` `#A100FF` progress bar:** Added `.progress--bottom` (`bottom: 0; z-index: 84`) in [`progress.css`](../../../assets/css/shared/progress.css), removed `.audio-dock__rail` / `.audio-dock__rail-fill` and `dockRailFill`, and added `padding-bottom: calc(3px + env(safe-area-inset-bottom))` to `.audio-dock` (`z-index: 82`) so the single scroll bar sits cleanly beneath the open dock.
- **Mobile top chrome & safe-area bleed fix:** Added `<meta name="theme-color" content="#000000">` across all `12` root ES templates (compiled to `/en/`), wired `syncThemeColor(light)` in [`theme.js`](../../../assets/js/core/theme.js), made mobile `.nav` opaque in [`nav.css`](../../../assets/css/shared/nav.css), snapped `html.idx-nav-off .idx.is-stuck` to `top: env(safe-area-inset-top); padding-top: 0;`, and added a theme-matched `body::before` safe-area shield in [`brief-index.css`](../../../assets/css/shared/brief-index.css).
- **Transparent secondary mobile hamburger:** Scoped solid `#A100FF` hamburger fill to `html[data-nav-context="home"]` and switched all secondary pages (`html:not([data-nav-context="home"])`) to a transparent borderless icon (`#FFFFFF` Dark / `#0A0A0A` Light), flipping back to `#A100FF` + `#FFFFFF` when `.nav__hamburger--open`.
- **Release & docs sync:** Bumped `v1.13.1` across `38` files via `tools/release.py --bump v1.13.1`, synced `README.md` (`readme.py --sync`), `DICTIONARIES.md` (`2,072` keys), `docs/v4/plans/README.md`, and `docs/v4/completion-reports/README.md`.

## Visual Review

Brief `01` desktop (`1440×900`) and mobile (`390×844`) Dark/Light screenshots were reviewed and explicitly approved prior to running the release bump and CI gates.

## Verification

- `python3 tools/parity.py`: `{"parity": 0, "missing": 0, "shadow": 0, "fallback": 0}` (`failures: 0`)
- `python3 tools/order.py --strict`: `out of place: 0` across all 12 pages
- `python3 tools/orphans.py`: `{"dictionaries": 15, "keys": 2072, "orphans": 0}` (`failures: 0`)
- `python3 tools/links.py`: `227 Markdown files, 1513 relative links, 0 broken` (`failures: 0`)
- `python3 tools/imagery.py`: `66` manifest files, `7` brief files, `failures: 0`
- `python3 tools/locales.py --check`: `root_es_pages: 12, en_pages: 12, es_redirect_stubs: 12, legacy_redirect_stubs: 5, csp_files_verified: 41, failures: 0`
- `python3 tools/readme.py --check`: `version: v1.13.1, i18n_keys: 2072, warnings: 0, failures: 0`
- `python3 tools/release.py --check`: `version: v1.13.1, checked_pages: 24, failures: 0`
- `node tools/regress.mjs --out /tmp/regress-out --screenshots failures --concurrency 4`: `48/48` passed, `0` failures (`32,966 ms`)
- `python3 tools/authorship.py --range origin/main..HEAD`: verified after commit
