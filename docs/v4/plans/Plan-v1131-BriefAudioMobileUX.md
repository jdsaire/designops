# Plan — `v1.13.1` Brief Audio UX & Mobile Chrome Polish (`fix/v1131-brief-audio-mobile-ux`)

- **Release:** `v1.13.1` (patch bump from `v1.13.0`)
- **Issues:** Partial `#106`, Refs `#134`, Refs `#135`
- **Base:** `origin/main` @ `f5346f2` (PR `#139` merged at `85ea406`)
- **Date:** 21 Dec 2026

## Scope

Apply UX and mobile chrome refinements across all four Work Briefs (`01` AccreditaPass, `02` Trust & Verify, `03` TUUA Transfer, `04` Portfolio Evolution) and shared mobile navigation/theme chrome, without modifying Draft PR `#109`, `/design-system/` body sections `01–06` (`#89`), `/contact/` & `/feedback/` forms (`#132`), or binary PDF CVs.

## Changes

1. **Retire floating whisper pop-up:** Remove `[data-audio-whisper]` markup, CSS, JS (`heroProbe`, `IntersectionObserver`, `updateWhisper`), and dictionary keys `ui_audio_whisper` / `ui_audio_whisper_close` (`briefs-ui.{en,es}.json`: `63 -> 61`, site total `2,074 -> 2,072`).
2. **Short AI voice disclosure (all breakpoints, banner + dock):**
   - ES: `"Resumen en audio creado con voces sintéticas de IA"`
   - EN: `"Audio summary created with AI voices"`
3. **Symmetric `50/50` single-CTA conversion banner (`>=768px`):** Replace the duplicate embedded banner controls (scrub/time/mute) with a single Play/Pause capsule (`.audio-banner__cta`) inside a `1fr 1fr` grid matching the `#A100FF` hub card. Clicking it activates the single bottom mini-player dock (`[data-audio-dock]`).
4. **Trailing SR-8 Listen capsule (desktop & mobile):** Reorder DOM inside `nav[data-idx]` across all 4 Briefs so `.idx__pick` + `.idx__list` sit flush left and `.idx__audio-btn` sits at the far right edge (matching visual and Tab order). On `<768px`, preserve the `3px` left accent on `.idx__select` and add a `1px` right vertical divider on `.idx--has-audio .idx__pick`.
5. **Single bottom `3px` `#A100FF` scroll progress bar (double-bar fix):** Move `.progress` to `bottom: 0` (`.progress--bottom`, `z-index: 84`), delete redundant `.audio-dock__rail` / `.audio-dock__rail-fill` from all 4 Briefs and `brief-audio.{css,js}`, and add `padding-bottom: calc(3px + env(safe-area-inset-bottom))` to `.audio-dock` (`z-index: 82`) so exactly one `3px` bar renders cleanly beneath the open dock.
6. **Opaque mobile navbar & iOS safe-area top shield:** Add `<meta name="theme-color" content="#000000">` to all `12` root ES templates (compiled to `/en/`), add `syncThemeColor(light)` in `assets/js/core/theme.js` (`#FFFFFF` Light / `#000000` Dark), set opaque mobile `.nav` (`backdrop-filter: none`), snap `html.idx-nav-off .idx.is-stuck` to `top: env(safe-area-inset-top); padding-top: 0;`, and paint an opaque theme-matched `body::before` safe-area shield (`z-index: 102`).
7. **Transparent mobile hamburger on secondary pages:** Keep the solid `#A100FF` `44×44` square hamburger exclusively on Home (`html[data-nav-context="home"]`). On all secondary pages (`html:not([data-nav-context="home"])`), render a transparent borderless hamburger with `var(--color-brand-white)` lines (`#FFFFFF` Dark / `#0A0A0A` Light), flipping back to `#A100FF` + `#FFFFFF` when open (`.nav__hamburger--open`).

## Verification Plan

- Compile `/en/` mirrors and `/es/` stubs via `python3 tools/locales.py --write`.
- Visually inspect Brief `01` desktop (`1440×900`) and mobile (`390×844`) Dark/Light screenshots before bumping and running CI gates.
- Bump `v1.13.1` via `python3 tools/release.py --bump v1.13.1`, sync `README.md` (`readme.py --sync`), `DICTIONARIES.md` (`2,072` keys), `CHANGELOG.md`, and `docs/v4/` ledgers.
- Pass all `9` Python static-integrity gates and the `48`-cell Chromium `tools/regress.mjs` matrix.
- Validate PR body issue link via `tools/pr_issues.py`.
