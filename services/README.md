# services/

Dedicated bilingual audience pages under `/services/<slug>/`. Every page sits two directory levels below root (`data-nav-depth="2"`) so [`../assets/js/core/paths.js`](../assets/js/core/paths.js) resolves shared styles, scripts, and dictionaries cleanly via `../../`.

| Folder | Who it's for |
|---|---|
| [`forward-deployed-engineer/`](forward-deployed-engineer/README.md) | Track 01 · Companies (`Forward Deployed Engineer`) |
| [`ai-educator/`](ai-educator/README.md) | Track 02 · Universities & Programs (`AI Educator: Brand to Code Courses` / `Cursos de IA: Marca a Código`) |

## Shared Chassis Standard & Queue

Both live tracks enforce `<=42`-char (`<=2`-line desktop) section headlines, zero Act 01 callout banners before the storyboard, and Brief 03 Act 01 progressive disclosure (`<=1023px` inline accordion / `>=1024px` right-side `#srvPanel` with `<strong>` leads via `data-i18n-html`). Track 03 (`/services/ai-web-architect/`, Draft PR #109) inherits `#srvPanel` automatically on rebase and is queued next to drop its Act 01 `.srv-recruiter-cue` banner, tighten headings to `<=42` chars, and add `<strong>` disclosure leads.
