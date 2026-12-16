# Plan · Main Spanish Polish, AccreditaPass Video Thumbnail & Live Services Wiring (`v1.8.1`)

- **Target Version:** `v1.8.1`
- **Branch:** `feat/v181-main-services-polish` (cut from `origin/main` after PR `#108`)
- **Scope:**
  1. Hero subline copy updated with italicized *forward thinkers* (`data-i18n-html` in EN/ES) replacing the three-group list.
  2. AccreditaPass Card 01 preview MP4 ([`assets/media/work-01-sports.mp4`](../../../assets/media/work-01-sports.mp4)) transcoded without audio (`faststart`, ~966 KB) with desktop hover/focus playback, mobile viewport autoplay, `work-01-sports-800.webp` poster fallback (`SR-5` preserved), pause/play toggle wired to `<video>`, `prefers-reduced-motion` safety, and `media-src 'self'` CSP (`SR-2`).
  3. Spanish editorial copy audit across [`i18n/main.es.json`](../../../i18n/main.es.json) and [`assets/i18n/es.json`](../../../assets/i18n/es.json), plus `terms_body` sync across dictionaries and static fallback markup.
  4. Card 04 updated to `04 · ARQUITECTURA WEB` (`04 · WEB ARCHITECTURE`) with invitation heading and aligned Briefs dropdown tag (`Arquitectura web` / `Web Architecture`).
  5. Card 05 simplified to `05 · GASTRONOMÍA` (`05 · GASTRONOMY`) with explicit in-exploration promise heading and borderless inline stack caption (`Python, RAG multimodal, roles de recomendación y MCP`), matched visually on Card 06 (`06 · ECONOMÍA CIRCULAR`).
  6. Site-wide Services wiring across all `12` canonical pages: connect `Forward Deployed Engineer` and `AI Educator` (`Docente en IA`) in `#servicesMenu`, `#overlayServicesMenu`, Main `#services` Cards 01–02, and new 2nd footer column (`Services` / `Servicios`); temporarily hide `Web Architect` from the navbar (`2`-column dropdown grid per `SR-7`) and show a non-interactive `Próximamente` / `Coming soon` status pill on Main Services Card 03.
  7. Standardize `.footer__tagline` display scale in [`assets/css/shared/footer.css`](../../../assets/css/shared/footer.css) to match Main `.section__headline`, expand desktop `.footer__map` to 4 columns (`2×2` on mobile), and bump cache-bust parity to `v1.8.1`.
- **Verification:** Python copy/lint, `parity.py`, `order.py --strict`, `orphans.py`, `links.py`, `imagery.py`, `authorship.py`, and JS syntax checks (`node --check`), with [`tools/regress.mjs`](../../../tools/regress.mjs) updated for GitHub Actions `48`-cell Chromium CI (local browser matrix and before/after screenshot diffs skipped by explicit owner request for urgent delivery).
