# Dashboard organism — capability spec (`.hlr--story`, v1)

Peer of [`../../v3/organisms/gantt-organism.spec.md`](../../v3/organisms/gantt-organism.spec.md). Canonical styling lives in [`../../../assets/css/shared/dashboard.css`](../../../assets/css/shared/dashboard.css), complemented by brief footnotes and chart helpers in [`../../../assets/css/shared/brief-charts.css`](../../../assets/css/shared/brief-charts.css).

Supersedes the undocumented inline header of `shared/dashboard.css` by formally specifying the **Clean Editorial Infographic Boards (`.hlr--story`)** introduced on `/history/` (`v1.9.0`, PR `#119`) and scheduled for Work Briefs `01–04`.

## Purpose and instantiation contract

One panel communicates measured or clearly attributed figures followed immediately by their editorial takeaway:

1. Outer hairline frame: `.hlr.hlr--story` (`border: 1px solid var(--border-hairline); background: var(--surface-card); border-radius: 0;`).
2. Figures segment: `.hlr__seg.hlr__seg--figs` opening with `.hlr__h` (`ui_dash_figs_h`, e.g., `The figures` / `Las cifras`).
3. Figure cards grid: `.hl__list` containing `.hl__item` entries (each with `.hl__n` mobile numeral, `.viz` desktop visual encoding, and `.hl__tx` holding `.hl__l` uppercase label + `.hl__x` explanatory line).
4. Divider baton: `.hlr__baton` (`2px` `#A100FF` horizontal rule with solid `--color-brand-purple` chip `ui_dash_means`, e.g., `What it means` / `Qué significan`).
5. Insights segment: `.hlr__seg.hlr__seg--ins` (`border-top: 1px solid var(--border-hairline); background: var(--surface-card);`) holding `.ins` statements (`border-left: 3px solid var(--color-brand-purple)`). Optional `.synthesis.chart-aside` footnotes follow the panel on desktop (`>=768px`).

**Instantiation contract:** Consumers author semantic markup + localized copy keys only (`ui_dash_figs_h`, `ui_dash_means`, card labels/values/notes). Pages never fork `.hlr--story` rules in page-scoped stylesheets.

## Responsive split (`>=768px` vs `<768px`)

| Surface | Desktop (`>=768px`) | Mobile (`<768px`) |
|---|---|---|
| Primary figure display | `.hl__n` hidden (`display: none`); `.viz` structural encoding shown | `.viz` hidden (`display: none`); `.hl__n` solid typographic numeral shown (`clamp(1.8rem, 3vw, 2.7rem)`, `fw-black`, `--color-brand-white`) |
| Card container | `--surface-sunken`, `1px solid var(--border-hairline)`, `subgrid` row alignment (`min-width: 0`) | Borderless vertical stack separated by `1px solid var(--color-border-faint)` top dividers |
| Grid modifiers | `.hlr--3`: `repeat(3, minmax(0, 1fr))`; `.hlr--4`: `repeat(2, minmax(0, 1fr))` (`2×2` at both `>=768px` and `>=1024px`) | Single vertical column |
| Insights & footnotes | `.hlr__seg--ins` shifts to `1fr 1fr` at `>=1024px`; `.synthesis.chart-aside` visible | Single vertical column; `.chart-aside` hidden (`brief-charts.css`) to avoid dense mobile notes |

## Desktop visual encodings (`.viz` inside `.hlr--story`)

Each card selects the encoding matching the semantic shape of its data:

- **Direction (`.viz--delta`, `.viz--down` / `.viz--up`):** quiet `.viz__from`, square purple directional SVG arrow `.viz__arr`, dominant `.viz__to`.
- **Proportional share / split (`.viz__bar` + `.viz__legend`):** `0.5rem` segmented bar supporting up to four series (`.viz__seg--0` `#A100FF`, `.viz__seg--1` ink `35%`, `.viz__seg--2` purple `52%`, `.viz__seg--3` ink `22%`) with paired `.viz__key--{0..3}` legend swatches.
- **Milestone / completeness meter (`.viz__meter`):** `4`-column block grid with `.viz__block`, `.viz__block--full`, and `.viz__block--partial` (`88%` split fill), paired with tabular `.viz__span-meta`.
- **Unit matrix (`.viz__matrix`):** `11`-column dense square cell grid (`.viz__cell`, `.viz__cell--dim`) for countable discrete records.
- **Comparison rows (`.viz__rows`):** three-track grid (`2.2rem 1fr auto`) with `.viz__tag`, `.viz__track` / `.viz__fill--{0,1}`, and right-aligned tabular `.viz__val`.
- **Interactive jump chips (`.viz__pills` / `.viz__pill`):** uppercase `0.6875rem` buttons (`--surface-raised`, `1px` `--border-hairline`) promoting to `--color-brand-purple` fill + `#FFFFFF` ink on hover/focus (`outline: 2px solid var(--color-brand-purple); outline-offset: 2px`).

## Honesty, theme, and accessibility standards

- **Evidence separation:** Never hide simulated figures behind neutral wording. Where figures come from simulations or estimates, state the scope clearly in the card caption `.hl__x` or `.synthesis` note rather than mixing measured and simulated values.
- **Theme parity (Dark & Light):** Uses `--surface-card`, `--surface-sunken`, `--surface-raised`, `--border-hairline`, `--color-brand-white`, `--color-text-muted`, `--color-purple-light`, and `--color-on-brand`. Zero drop shadows and universal `border-radius: 0`.
- **Contrast (WCAG 2.2 AA):** `.hlr__h` uses `--color-purple-light` (`9.41:1` on Dark `#0A0A0A`, `6.29:1` on Light `#F7F7F7` / `6.74:1` on `#FFFFFF`). `.hlr__baton span` and hovered `.viz__pill` pair `#FFFFFF` on `#A100FF` (`5.30:1`).
- **Reduced motion:** All data encodings are static. Under `prefers-reduced-motion: reduce`, `.viz__pill` sets `transition: none`.

## Deliberately excluded

- Animated chart entrance sweeps or looping pulse indicators inside figures.
- Tooltips that hide essential context on hover only (mobile has no hover).
- Inline pie/donut charts or rounded SaaS card shadows.
- Hardcoded page-specific copy inside `shared/dashboard.css`.

## Consumers and rollout status

| Page | Status | Variant | Notes |
|---|---|---|---|
| `/history/` & `/en/history/` | Live (`v1.9.0`, PR `#119`) | `.hlr--story.hlr--3` & `.hlr--story.hlr--4` | Reference implementation (`#lab-figures`, `#pre-lab-figures`) with clickable `.viz__pill` jumps |
| Brief `01` (`work/accreditapass/`) | Legacy `.hlr` — queued for PR `#77` | Target `.hlr--story.hlr--3` | `4 → 1`, `8 → 18`, `545` bar (`512/33`) + `3` desktop footnotes |
| Brief `02` (`work/trust-verify-brief/`) | Legacy `.hlr` — queued for PR `#78` | Target `.hlr--story.hlr--3` | Fraud-verification & test metrics |
| Brief `03` (`work/airport/`) | No `.hlr` yet — evaluate in PR `#79` | Candidate `.hlr--story.hlr--3` | Compact verified metrics board alongside existing Act `06` screen relay |
| Brief `04` (`work/portfolio-evolution/`) | Legacy `.hlr` — queued for PR `#80` | Target `.hlr--story.hlr--3` / `.hlr--4` | Live site counts synced to release version |

## Pass/fail verification checklist

1. **ZERO RADIUS & ZERO SHADOW** — `border-radius: 0` and `box-shadow: none` across panel, cards, bars, and chips.
2. **SUBGRID ALIGNMENT (`>=768px`)** — Figure visuals and `.hl__tx` rows align horizontally across sibling cards in `.hlr--3` and `.hlr--4`.
3. **MOBILE CLEANLINESS (`<768px`)** — `.viz` and `.chart-aside` are `display: none`; `.hl__n` reads clearly in solid `--color-brand-white` without overflow.
4. **WCAG 2.2 AA (DARK & LIGHT)** — Labels, values, `.hlr__h`, `.hlr__baton`, and `.viz__pill` states pass `>= 4.5:1`.
5. **KEYBOARD & REDUCED MOTION** — `.viz__pill` displays a `2px` purple `focus-visible` outline; transitions disable under `prefers-reduced-motion: reduce`.
6. **TABULAR NUMERALS** — `.viz__span-meta` and `.viz__val` use `font-variant-numeric: tabular-nums`.
