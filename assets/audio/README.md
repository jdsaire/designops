# Self-Hosted Deep Dive Audio (`assets/audio/`)

Self-hosted bilingual (~1:33–1:51) executive audio summaries (`MP3`, 128 kbps CBR, 24 kHz mono, `preload="metadata"`, zero autoplay, zero cookies, zero third-party embeds). Served on Briefs `01–04` (and `/deep-dives/` in PR 2) with `media-src 'self'` CSP strictly scoped to pages carrying `<audio>`.

| Brief | EN File | Duration (EN) | Size (EN) | ES File | Duration (ES) | Size (ES) |
|---|---|---|---|---|---|---|
| Brief 01 · AccreditaPass | [`briefs/accreditapass-en.mp3`](briefs/accreditapass-en.mp3) | `1:50` (`PT1M50S`) | `1,759,149 B` | [`briefs/accreditapass-es.mp3`](briefs/accreditapass-es.mp3) | `1:51` (`PT1M51S`) | `1,772,589 B` |
| Brief 02 · Trust & Verify | [`briefs/trust-verify-brief-en.mp3`](briefs/trust-verify-brief-en.mp3) | `1:42` (`PT1M42S`) | `1,630,893 B` | [`briefs/trust-verify-brief-es.mp3`](briefs/trust-verify-brief-es.mp3) | `1:48` (`PT1M48S`) | `1,725,741 B` |
| Brief 03 · TUUA Transfer | [`briefs/airport-en.mp3`](briefs/airport-en.mp3) | `1:40` (`PT1M40S`) | `1,600,557 B` | [`briefs/airport-es.mp3`](briefs/airport-es.mp3) | `1:33` (`PT1M33S`) | `1,491,501 B` |
| Brief 04 · Portfolio Evolution | [`briefs/portfolio-evolution-en.mp3`](briefs/portfolio-evolution-en.mp3) | `1:34` (`PT1M34S`) | `1,506,477 B` | [`briefs/portfolio-evolution-es.mp3`](briefs/portfolio-evolution-es.mp3) | `1:38` (`PT1M38S`) | `1,571,373 B` |

Total EN: `6:46` (`406.05s`) · Total ES: `6:50` (`410.07s`) · Combined payload: `13,058,271 B` (`~12.45 MiB`).
