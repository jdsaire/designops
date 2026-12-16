# Plan · Full-Site AI Lab `og:image` Rollout & Social Meta Parity · v1.8.2

## Context

Following PR [`#87`](https://github.com/jdsaire/designops/pull/87) (`v1.5.3`, [`Plan-v153-MainOgImage.md`](Plan-v153-MainOgImage.md)), Main (`https://jdsaire.com/`) adopted the approved WhatsApp-optimized **Prototype D** electric-purple AI Lab card ([`og-01-main.png`](../../../assets/img/og/og-01-main.png), `1200×630` lossless RGB PNG, `124,066 B` / `121.2 KB`, `?v=2`), while Phase 2 of issue [`#86`](https://github.com/jdsaire/designops/issues/86) remained open:

1. Nine legacy `v1.3.0` cards (`og-02` through `og-10`) remained at `1200×627`, weighing `150.9–514.0 KB` (`6` of `9` exceeding WhatsApp's `~300 KB` preview limit) with retired `PRODUCT LAB` branding, and lacked `og:site_name`, `og:image:type`, `og:image:alt`, `?v=2`, and `twitter:*` tags.
2. [`history/index.html`](../../../history/index.html) still referenced retired `og-02-about.png` displaying `"About"` and `jdsaire.com/about`.
3. Live Services tracks (`/services/forward-deployed-engineer/` and `/services/ai-educator/`) still pointed to interim `og-01-main.png?v=2` pending dedicated social cards.
4. Draft PR `#109` (`/services/ai-web-architect/`) is not deployed and stays explicitly out of scope (`og-13-service-web-architect.png` ships with PR `#109`).

This release executes `v1.8.2` on branch `feat/v182-og-images-rollout` from `origin/main` (`e71aebb`, PR `#111`), authored solely by `Juan Diego S.`, closing issue `#86`.

## Decisions Locked at Prototype & Plan Review

- **Unified Electric-Purple Disruptor System:** Extend Main's Prototype D canvas (`#C64DFF → #A100FF → #540099` diagonal gradient, sharp geometric facet planes, `#000000` `82px` anchor strip with `AI Product & Experience Engineer` and uniform `jdsaire.com`) across all `11` deployed subpages, pairing `JD·SAIRE [AI LAB]`, a crisp dark-glass category kicker, and a 2-line `Archivo 900` Scorpio Display headline (`#000000` italic highlight slab) with each page's bespoke white/lilac faceted Prism icon + `#A100FF` cutouts + `3` rising sparks.
- **Asset Hygiene (`og-02-history.png` + `og-11` / `og-12`):** Rename `og-02-about.png` → `og-02-history.png` (removing the stale file), upgrade `og-03` through `og-10` in place, and add `og-11-service-fde.png` and `og-12-service-educator.png`. Every PNG ships lossless `1200×630` RGB under `111 KB` (`94.3–108.2 KB`, `64%–82%` lighter than `v1.3.0`).
- **Surgical `<head>` Updates (`SR-2` Preserved):** Add `og:site_name`, `og:type` (on the `4` briefs), `og:image:type`, `og:image:alt`, `?v=2`, `630` height, and matching `twitter:card` (`summary_large_image`) tags across the `11` subpages without altering existing `<title>`, `<meta name="description">`, `og:title`, `og:description`, or any inline `<script>` / `<style>` SHA-256 CSP hash.
- **All-12 Automated CI Guard ([`tools/regress.mjs`](../../../tools/regress.mjs)):** Replace the Main-only OG block with an `EXPECTED_OG_CARDS` loop across all `12` canonical pages asserting OG + Twitter meta parity, HTTP `200`, PNG magic bytes, `1200×630` IHDR dimensions, `<= 184,320 B` (`180 KB`) ceiling, and HTTP `404` on retired `og-02-about.png`, plus dedicated `ogFile` checks in `SERVICE_TRACKS`.
- **Release & Ledger Sync (`v1.8.2`):** Bump `.footer__version` and CSS/JS `?v=1.8.2` across all `12` canonical pages, close `#111` in [`CHANGELOG.md`](../../../CHANGELOG.md), sync [`README.md`](../../../README.md), [`assets/img/README.md`](../../../assets/img/README.md), [`tools/README.md`](../../../tools/README.md), and archive this plan and completion report (`SR-4`).

## Planned Commits on `feat/v182-og-images-rollout`

1. `feat(og): ship Main-style 1200x630 og:image cards across 11 subpages`: Install `og-02-history.png` through `og-12-service-educator.png` (`94.3–108.2 KB`) and delete `og-02-about.png`.
2. `feat(meta): upgrade Open Graph and Twitter card metadata across 11 subpages`: Upgrade social meta tags across all `11` deployed subpages with `SR-2` inline hashes unchanged.
3. `test(ci): enforce 1200x630 <=180KB og:image and Twitter card parity on all 12 pages`: Extend [`tools/regress.mjs`](../../../tools/regress.mjs) across all `12` pages and retired `og-02-about.png`.
4. `chore(release): bump v1.8.2 parity, sync #111 ledger, and archive plan and report`: Bump `v1.8.2` across all `12` canonical pages, update `SR-4` documentation, and archive this plan and completion report.

## Verification

- All six `tools/*.py` checks (`authorship.py`, `parity.py`, `links.py`, `orphans.py`, `order.py --strict`, `imagery.py`) exit `failures: 0` / `out of place: 0`.
- `HTMLParser` `SR-2` check confirms all inline `<script>` and `<style>` SHA-256 hashes across all `12` canonical pages match `origin/main` byte-for-byte.
- `node tools/regress.mjs --out /tmp/regress-out --screenshots modals` passes `48/48` cells (`0` failures), verifying all `12` `og:image` cards (`200`, `1200×630`, `<= 180 KB`, `?v=2`), Twitter cards, `og-02-about.png` `404`, and `.footer__version === "v1.8.2"`.
