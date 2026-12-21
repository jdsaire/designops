# Plan · `v1.13.0` — Solid `#A100FF` Index Bar, Headphone CTA & 2-Component Audio Banner (`#134`, `#135`)

## Scope
Wave 2 PR 1 (`PR #139`) under parent epic `#106`, rebased onto `origin/main` (`45e1667`, `v1.12.1`):
1. Stage all 8 approved self-hosted `.mp3` summaries under `assets/audio/briefs/<slug>-{en,es}.mp3` (`accreditapass`, `trust-verify-brief`, `airport`, `portfolio-evolution`; total `6:46` EN / `6:50` ES).
2. Rebuild `SR-8` `brief-index.css` into a full-bleed solid brand-purple `#A100FF` (`--color-brand-purple`, solid `#FFFFFF` text at `5.30:1` AA, `rgba(0,0,0,0.18)` hover tint at `7.24:1` AA, `1px` top hairline separating the bar from the `#A100FF` mobile hamburger) secondary sticky bar across all `8` deployed index routes (`4` Briefs, `2` Services, `History`, `Design System`), visually hiding `.idx-eb` and `.srv-idx-head` globally as `.sr-only`, with `<768px` scroll-down `top: 0` + `env(safe-area-inset-top)` snap and scroll-up coexistence below the navbar.
3. Upgrade `brief-audio.{css,js}` with a high-contrast solid white `CTA-D` headphone capsule (`#8C00D9` resting `6.74:1` AA, `#F1E6FF` hover `5.62:1` AA, `#0A0A0A` playing `19.80:1` AAA; `Listen · 2 min` / `Escuchar · 2 min` `>=1200px`, `2 min` `<768px` / `900–1199px`, `44×44` icon-only `768–899px`), `#A100FF` scroll whisper pill with `#FFFFFF` border, popover-free bottom mini-player dock (`1x/1.25x/1.5x`, mute, scrub, dismiss, plain disclosure line), and end-of-brief **2-component marketing conversion banner** (embedded `<2 min` player with Play/Pause, scrub, time, Mute, plain AI disclosure + `#A100FF` Deep Dives `7 min` coming-next CTA panel).
4. Keep verbatim `<details>` transcripts exclusive to PR 2 (`/deep-dives/`), standardize Brief `03` with `Resumen generado con IA` / `Read AI summary` (`hero_short` EN/ES), add `PodcastEpisode` / `AudioObject` JSON-LD, enable `media-src 'self'` strictly on Briefs `01–04`, and re-measure all `16` `SR-3` read-time cells.

## Exclusions
Draft PR `#109` (`#131`), `/design-system/` body sections `01–06` (`#89`), `/contact/` & `/feedback/` forms (`#132`, merged in `v1.12.1`), and binary PDF résumés remain untouched.
