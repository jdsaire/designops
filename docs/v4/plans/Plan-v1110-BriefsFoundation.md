# Plan · `v1.11.0` · Briefs Foundation (PR 0)

> **Base:** `origin/main` @ `7a9a2bb` (`v1.10.1`, PR `#121`)
> **Branch:** `feat/v1110-briefs-foundation`
> **Target SemVer:** `v1.11.0`
> **Scope:** Foundational shared infrastructure unblocking parallel Work Briefs `01–04` (`#77`–`#80`). Zero editorial copy or Act `03` edits, zero `<audio>` tags, zero `media-src 'self'` CSP edits (`#106`), Draft PR `#109` untouched.

## Deliverables

1. **`assets/css/shared/brief-chassis.css`** — Editorial Brief archetype Hero (`min-height: auto`, subtle violet aura, safe `1–2L` EN/ES `H1` clamp, `HERO-3` `3px` purple deck rail, quiet outline `.kw` chips subordinated to `CTA-D`), Dark/Light WCAG 2.2 AA contrast fixes (`.rolestrip b`, `.reveal__btn`, `.panel__title`, `.panel__close:hover`, `.fnref`, `.reveal__body a`), and shared blocks (`.sim-notice`, `.proofstrip`, `.ui-specimen`, `.brief-faq`, `.brief-conv`, `.imagery-note`). Linked in all 4 Briefs right after untouched inline `<style>` blocks (preserving all `SR-2` SHA-256 hashes).
2. **`assets/css/shared/brief-audio.css` + `assets/js/core/brief-audio.js`** — Dormant Audio Deep Dive player contract for `#106` Phase 2, using `rootPrefix` from `core/paths.js` so `/` depth `2` and `/en/` depth `3` resolve safely. Zero `<audio>` elements and zero `media-src 'self'` CSP changes.
3. **`docs/v4/organisms/dashboard-organism.spec.md` + `docs/v4/organisms/README.md`** — Formal spec for `.hlr--story` (desktop `>=768px` vs mobile `<768px`), peer of `docs/v3/organisms/gantt-organism.spec.md`. Synced `shared/dashboard.css` header comment, `assets/css/shared/README.md`, `assets/js/core/README.md`, `docs/v3/organisms/README.md`, and `docs/v4/README.md`.
4. **4 `SR-5` `3:2` editorial WebP pairs** (`assets/img/work/more-0{1..4}-*-{480,800}.webp`, EXIF stripped, `480w <= 60 KB`, `800w <= 120 KB`, zero text/logos/faces) replacing the 4 legacy SVGs in `.brief-more` across all 4 Briefs (zero `.dl__tag`, `.imagery-note` added, 4 legacy SVGs removed via `git rm`, `imagery-manifest.json` and `work_card{1..4}_img_alt` updated, `assets/img/README.md` and `SR-5` scope synced).
5. **Validators (`tools/imagery.py` & `tools/regress.mjs`)** — Recursive `assets/img/briefs/` `SR-5` check + EXIF check on manifest WebPs + critical non-lazy asset budgets (`160 KiB` images / `360 KiB` assets); `regress.mjs` `.brief-more` WebP/zero-tag/note assertions, conditional `FAQPage` 1:1 DOM sync on Briefs (keeping `Article` + `publisher: #person` and unconditional ban on `Product`/`Offer`/`AggregateRating`/`OfferCatalog`), and separation of `fetchedImgBytes` from initial-load `briefNetBytes`.
6. **Release & Ledgers** — `python3 tools/release.py --bump v1.11.0` (`locales.py --write`), `SR-4` ledgers (`CHANGELOG.md`, `README.md`, plan & completion report), full 8 Python checks + 48-cell Chromium matrix (`tools/regress.mjs`), single PR authored solely by `Juan Diego S.`.

## Verification Gates

- `python3 tools/authorship.py --range origin/main..HEAD`
- `python3 tools/parity.py`
- `python3 tools/links.py`
- `python3 tools/orphans.py`
- `python3 tools/order.py --strict`
- `python3 tools/imagery.py`
- `python3 tools/locales.py --check`
- `python3 tools/release.py --check`
- `NODE_PATH=/tmp/pw-local/node_modules node tools/regress.mjs --out /tmp/regress-out --screenshots failures`
- Targeted contrast, Editorial Brief Hero geometry, `SR-3` read-time delta, `brief-audio.js` `resolveAudioSrc`, and negative `FAQPage` checks.
