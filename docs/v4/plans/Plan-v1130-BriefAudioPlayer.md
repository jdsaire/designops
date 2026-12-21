# Plan · `v1.13.0` — Solid `#42007A` Index Bar, Headphone CTA & 2-Component Audio Banner (`#134`, `#135`)

## Scope
Wave 2 PR 1 (`PR #139`) under parent epic `#106`, rebased onto `origin/main` (`45e1667`, `v1.12.1`):
1. Stage all 8 approved self-hosted `.mp3` summaries under `assets/audio/briefs/<slug>-{en,es}.mp3` (`accreditapass`, `trust-verify-brief`, `airport`, `portfolio-evolution`; total `6:46` EN / `6:50` ES).
2. Promote `--color-purple-deep: #42007A` (existing prism shadow token, `13.88:1` AAA with `#FFFFFF`, `2.62:1` step vs `#A100FF` hamburger) and rebuild `SR-8` `brief-index.css` into a full-bleed solid secondary sticky bar across all `8` deployed index routes (`4` Briefs, `2` Services, `History`, `Design System`), visually hiding `.idx-eb` and `.srv-idx-head` globally as `.sr-only`, with `<768px` scroll-down `top: 0` + `env(safe-area-inset-top)` snap and scroll-up coexistence below the navbar.
3. Upgrade `brief-audio.{css,js}` with a high-contrast solid white `CTA-D` headphone capsule (`Listen · 2 min` / `Escuchar · 2 min` `>=1200px`, `2 min` `<768px` / `900–1199px`, `44×44` icon-only `768–899px`), `#42007A` scroll whisper pill, popover-free bottom mini-player dock (`1x/1.25x/1.5x`, mute, scrub, dismiss, plain disclosure line), and end-of-brief **2-component marketing conversion banner** (embedded `<2 min` player with Play/Pause, scrub, time, Mute, plain AI disclosure + `#42007A` Deep Dives `7 min` coming-next CTA panel).
4. Keep verbatim `<details>` transcripts exclusive to PR 2 (`/deep-dives/`), standardize Brief `03` with `Resumen generado con IA` / `Read AI summary` (`hero_short` EN/ES), add `PodcastEpisode` / `AudioObject` JSON-LD, enable `media-src 'self'` strictly on Briefs `01–04`, and re-measure all `16` `SR-3` read-time cells.

## Exclusions
Draft PR `#109` (`#131`), `/design-system/` body sections `01–06` (`#89`), `/contact/` & `/feedback/` forms (`#132`, merged in `v1.12.1`), and binary PDF résumés remain untouched.
