/* core/brief-audio.js — Two-Layer Deep Dive Audio Player & Conversion Banner runtime (#106, #134, #135).
   Resolves locale-safe MP3 paths through rootPrefix from core/paths.js so depth 2 (/work/<slug>/),
   depth 1 (/deep-dives/), and depth 3 (/en/work/<slug>/) never hardcode relative climbs.
   Syncs SR-8 headphone CTA, scroll whisper pill, embedded conversion-banner player, and bottom dock.
   SR-1 safe: textContent and setAttribute only, zero innerHTML, zero cookies, zero autoplay on load. */
import { rootPrefix } from './paths.js';

const SPEEDS = [1, 1.25, 1.5];

function currentLang() {
  return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'es';
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function resolveAudioSrc(slug, lang = currentLang()) {
  const safeSlug = String(slug || '').trim().replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const safeLang = lang === 'en' ? 'en' : 'es';
  return `${rootPrefix}assets/audio/briefs/${safeSlug}-${safeLang}.mp3`;
}

function readLabel(stringsRoot, key, fallback) {
  if (stringsRoot) {
    const el = stringsRoot.querySelector(`[data-k="${key}"]`);
    if (el && el.textContent.trim()) return el.textContent.trim();
  }
  return fallback;
}

export function initBriefAudio(root = document) {
  const trackNodes = [...root.querySelectorAll('[data-brief-audio]')];
  if (!trackNodes.length) return 0;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stringsRoot = root.querySelector('[data-audio-strings]');
  const dock = root.querySelector('[data-audio-dock]');
  const whisper = root.querySelector('[data-audio-whisper]');
  const autoNextEl = root.querySelector('[data-audio-autoplay-next]');

  const dockPlay = dock ? dock.querySelector('[data-dock-play]') : null;
  const dockTitle = dock ? dock.querySelector('[data-dock-title]') : null;
  const dockTime = dock ? dock.querySelector('[data-dock-time]') : null;
  const dockTimeMob = dock ? dock.querySelector('[data-dock-time-mob]') : null;
  const dockRailFill = dock ? dock.querySelector('[data-dock-rail-fill]') : null;
  const dockScrub = dock ? dock.querySelector('[data-dock-scrub]') : null;
  const dockSpeed = dock ? dock.querySelector('[data-dock-speed]') : null;
  const dockMute = dock ? dock.querySelector('[data-dock-mute]') : null;
  const dockTranscript = dock ? dock.querySelector('[data-dock-transcript]') : null;
  const dockDismiss = dock ? dock.querySelector('[data-dock-dismiss]') : null;
  const dockStatus = dock ? dock.querySelector('[data-dock-status]') : null;

  const tracks = [];
  const trackBySlug = new Map();

  trackNodes.forEach(node => {
    if (node.dataset.audioInit === 'true') return;
    node.dataset.audioInit = 'true';
    const slug = (node.dataset.audioSlug || '').trim().toLowerCase();
    const audio = node.querySelector('audio');
    if (!slug || !audio) return;
    audio.setAttribute('preload', 'metadata');
    const titleEl = node.querySelector('[data-audio-track-title]');
    const transcriptEl = node.querySelector('details[data-audio-transcript]') ||
      document.querySelector(`details[data-audio-transcript="${slug}"]`);
    const bannerScrub = node.querySelector('[data-banner-scrub]');
    const bannerTime = node.querySelector('[data-banner-time]');
    const bannerMute = node.querySelector('[data-banner-mute]');
    const entry = {
      slug,
      node,
      audio,
      titleEl,
      transcriptEl,
      bannerScrub,
      bannerTime,
      bannerMute,
      finished: false,
    };
    tracks.push(entry);
    trackBySlug.set(slug, entry);
  });

  if (!tracks.length) return 0;

  let active = null;
  let speedIdx = 0;
  let isMuted = false;
  let dismissed = false;
  let pastHero = false;

  const txtPlay = () => readLabel(stringsRoot, 'play', currentLang() === 'en' ? 'Play' : 'Reproducir');
  const txtPause = () => readLabel(stringsRoot, 'pause', currentLang() === 'en' ? 'Pause' : 'Pausar');
  const txtMute = () => readLabel(stringsRoot, 'mute', currentLang() === 'en' ? 'Mute' : 'Silenciar');
  const txtUnmute = () => readLabel(stringsRoot, 'unmute', currentLang() === 'en' ? 'Unmute' : 'Activar sonido');
  const txtUnavailable = () => readLabel(stringsRoot, 'unavailable', currentLang() === 'en' ? 'Audio unavailable right now.' : 'Audio no disponible en este momento.');

  const getTrackTitle = entry => {
    if (entry.titleEl && entry.titleEl.textContent.trim()) return entry.titleEl.textContent.trim();
    return entry.node.dataset.audioTitle || entry.slug;
  };

  const syncDockHeight = () => {
    if (!dock || dock.hidden) {
      document.body.classList.remove('has-audio-dock');
      return;
    }
    document.body.classList.add('has-audio-dock');
    document.documentElement.style.setProperty('--audio-dock-h', `${Math.ceil(dock.offsetHeight)}px`);
  };

  const syncMuteUI = () => {
    const label = isMuted ? txtUnmute() : txtMute();
    if (dockMute) {
      dockMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
      dockMute.setAttribute('aria-label', label);
    }
    tracks.forEach(t => {
      t.audio.muted = isMuted;
      if (t.bannerMute) {
        t.bannerMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
        t.bannerMute.setAttribute('aria-label', label);
      }
    });
  };

  const syncTriggers = () => {
    document.querySelectorAll('[data-audio-trigger]').forEach(btn => {
      const slug = (btn.getAttribute('data-audio-trigger') || '').trim().toLowerCase();
      const playing = Boolean(active && active.slug === slug && !active.audio.paused);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    });
    if (dockPlay) {
      const playing = Boolean(active && !active.audio.paused);
      dockPlay.setAttribute('aria-pressed', playing ? 'true' : 'false');
      dockPlay.setAttribute('aria-label', playing ? txtPause() : txtPlay());
    }
  };

  const updateWhisper = () => {
    if (!whisper) return;
    const dockOpen = Boolean(dock && !dock.hidden);
    const allFinished = tracks.length === 1 && tracks[0].finished;
    const shouldShow = pastHero && !dockOpen && !dismissed && !allFinished;
    whisper.hidden = !shouldShow;
  };

  const updateEntryProgress = entry => {
    const cur = entry.audio.currentTime || 0;
    const dur = Number.isFinite(entry.audio.duration) ? entry.audio.duration : 0;
    const stamp = `${formatTime(cur)} / ${formatTime(dur)}`;
    const pct = dur > 0 ? Math.min(1, Math.max(0, cur / dur)) : 0;
    if (entry.bannerTime) entry.bannerTime.textContent = stamp;
    if (entry.bannerScrub) {
      entry.bannerScrub.value = String(pct * 100);
      entry.bannerScrub.setAttribute('aria-valuetext', stamp);
    }
    if (active === entry) {
      if (dockTime) dockTime.textContent = stamp;
      if (dockTimeMob) dockTimeMob.textContent = stamp;
      if (dockRailFill) dockRailFill.style.transform = `scaleX(${pct})`;
      if (dockScrub) {
        dockScrub.value = String(pct * 100);
        dockScrub.setAttribute('aria-valuetext', stamp);
      }
    }
  };

  const syncSourceForEntry = (entry, resumeIfPlaying = false) => {
    const nextSrc = resolveAudioSrc(entry.slug, currentLang());
    const currentSrc = entry.audio.getAttribute('src') || '';
    if (!currentSrc.endsWith(`assets/audio/briefs/${entry.slug}-${currentLang()}.mp3`)) {
      const wasPlaying = !entry.audio.paused;
      entry.audio.pause();
      entry.audio.setAttribute('src', nextSrc);
      entry.audio.load();
      if (dockStatus && active === entry) dockStatus.hidden = true;
      if (resumeIfPlaying && wasPlaying) {
        entry.audio.play().then(() => syncTriggers()).catch(() => showUnavailable(entry));
      }
    }
  };

  const showUnavailable = entry => {
    if (active !== entry) return;
    if (dockStatus) {
      dockStatus.hidden = false;
      dockStatus.textContent = txtUnavailable();
    }
    syncTriggers();
  };

  const openDockFor = entry => {
    active = entry;
    dismissed = false;
    entry.audio.playbackRate = SPEEDS[speedIdx];
    entry.audio.muted = isMuted;
    if (dockTitle) dockTitle.textContent = getTrackTitle(entry);
    if (dockTranscript) dockTranscript.hidden = !entry.transcriptEl;
    if (dockStatus) dockStatus.hidden = true;
    if (dock) dock.hidden = false;
    updateWhisper();
    syncDockHeight();
    updateEntryProgress(entry);
    syncTriggers();
  };

  const pauseOthers = keepEntry => {
    tracks.forEach(t => {
      if (t !== keepEntry && !t.audio.paused) {
        t.audio.pause();
      }
    });
  };

  const toggleTrack = slug => {
    const entry = trackBySlug.get(slug);
    if (!entry) return;
    syncSourceForEntry(entry, false);
    if (active === entry && !entry.audio.paused) {
      entry.audio.pause();
      syncTriggers();
      return;
    }
    pauseOthers(entry);
    openDockFor(entry);
    entry.audio.play().then(() => {
      if (dockStatus) dockStatus.hidden = true;
      syncTriggers();
    }).catch(() => showUnavailable(entry));
  };

  const wireScrub = (scrubEl, getEntry) => {
    if (!scrubEl) return;
    scrubEl.addEventListener('input', () => {
      const entry = getEntry();
      if (!entry) return;
      const dur = Number.isFinite(entry.audio.duration) ? entry.audio.duration : 0;
      if (dur > 0) {
        entry.audio.currentTime = (Number(scrubEl.value) / 100) * dur;
        updateEntryProgress(entry);
      }
    });
    scrubEl.addEventListener('keydown', evt => {
      const entry = getEntry();
      if (!entry) return;
      const dur = Number.isFinite(entry.audio.duration) ? entry.audio.duration : 0;
      if (dur <= 0) return;
      if (evt.key === 'ArrowLeft') {
        evt.preventDefault();
        entry.audio.currentTime = Math.max(0, entry.audio.currentTime - 5);
        updateEntryProgress(entry);
      } else if (evt.key === 'ArrowRight') {
        evt.preventDefault();
        entry.audio.currentTime = Math.min(dur, entry.audio.currentTime + 5);
        updateEntryProgress(entry);
      } else if (evt.key === 'Home') {
        evt.preventDefault();
        entry.audio.currentTime = 0;
        updateEntryProgress(entry);
      } else if (evt.key === 'End') {
        evt.preventDefault();
        entry.audio.currentTime = dur;
        updateEntryProgress(entry);
      }
    });
  };

  // Wire each track's audio events + embedded banner controls
  tracks.forEach(entry => {
    syncSourceForEntry(entry, false);
    entry.audio.addEventListener('loadedmetadata', () => {
      const durStr = formatTime(entry.audio.duration);
      entry.node.querySelectorAll('[data-audio-dur-live]').forEach(el => {
        el.textContent = durStr;
      });
      updateEntryProgress(entry);
    });
    entry.audio.addEventListener('timeupdate', () => updateEntryProgress(entry));
    entry.audio.addEventListener('play', syncTriggers);
    entry.audio.addEventListener('pause', syncTriggers);
    entry.audio.addEventListener('error', () => showUnavailable(entry));
    entry.audio.addEventListener('ended', () => {
      entry.finished = true;
      syncTriggers();
      updateWhisper();
      if (autoNextEl && autoNextEl.checked && tracks.length > 1) {
        const idx = tracks.indexOf(entry);
        const next = tracks[idx + 1];
        if (next) toggleTrack(next.slug);
      }
    });
    wireScrub(entry.bannerScrub, () => entry);
    if (entry.bannerMute) {
      entry.bannerMute.addEventListener('click', () => {
        isMuted = !isMuted;
        syncMuteUI();
      });
    }
  });

  // Wire all trigger buttons (SR-8 headphone button, whisper pill, banner play, hub cards)
  document.addEventListener('click', evt => {
    const trigger = evt.target.closest('[data-audio-trigger]');
    if (!trigger) return;
    const slug = (trigger.getAttribute('data-audio-trigger') || '').trim().toLowerCase();
    if (!trackBySlug.has(slug)) return;
    evt.preventDefault();
    toggleTrack(slug);
  });

  // Whisper close
  const whisperClose = whisper ? whisper.querySelector('[data-audio-whisper-close]') : null;
  if (whisperClose) {
    whisperClose.addEventListener('click', () => {
      dismissed = true;
      updateWhisper();
    });
  }

  // Dock controls
  if (dockPlay) {
    dockPlay.addEventListener('click', () => {
      if (!active) return;
      if (active.audio.paused) {
        active.audio.play().then(() => {
          if (dockStatus) dockStatus.hidden = true;
          syncTriggers();
        }).catch(() => showUnavailable(active));
      } else {
        active.audio.pause();
        syncTriggers();
      }
    });
  }

  if (dockSpeed) {
    dockSpeed.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const rate = SPEEDS[speedIdx];
      tracks.forEach(t => { t.audio.playbackRate = rate; });
      dockSpeed.textContent = `${rate}x`;
      const lbl = currentLang() === 'en' ? `Playback speed ${rate}x` : `Velocidad ${rate}x`;
      dockSpeed.setAttribute('aria-label', lbl);
    });
  }

  if (dockMute) {
    dockMute.addEventListener('click', () => {
      isMuted = !isMuted;
      syncMuteUI();
    });
  }

  wireScrub(dockScrub, () => active);

  if (dockTranscript) {
    dockTranscript.addEventListener('click', () => {
      if (!active || !active.transcriptEl) return;
      active.transcriptEl.open = true;
      active.transcriptEl.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      const sum = active.transcriptEl.querySelector('summary');
      if (sum) sum.focus({ preventScroll: true });
    });
  }

  const dismissDock = () => {
    if (active) active.audio.pause();
    if (dock) dock.hidden = true;
    dismissed = true;
    syncDockHeight();
    syncTriggers();
    updateWhisper();
  };

  if (dockDismiss) {
    dockDismiss.addEventListener('click', dismissDock);
  }
  document.addEventListener('keydown', evt => {
    if (evt.key !== 'Escape' || evt.defaultPrevented || !dock || dock.hidden) return;
    const overlay = document.getElementById('navOverlay');
    if (overlay && overlay.classList.contains('is-open')) return;
    const hasOpenMenu = [...document.querySelectorAll('header [aria-expanded="true"][aria-controls]')]
      .some(el => !el.closest('#navOverlay') && el.getClientRects().length > 0);
    if (hasOpenMenu) return;
    evt.preventDefault();
    dismissDock();
  });

  // Scroll threshold for whisper pill: show once user scrolls past hero
  const heroProbe = document.querySelector('section.hero, .pagehero');
  if (whisper && heroProbe && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        pastHero = !en.isIntersecting;
        updateWhisper();
      });
    }, { threshold: 0.05 });
    io.observe(heroProbe);
  } else if (whisper) {
    const onScroll = () => {
      pastHero = window.scrollY > 360;
      updateWhisper();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  window.addEventListener('resize', syncDockHeight, { passive: true });

  const reserveAudioLabelWidths = () => {
    document.querySelectorAll('.idx__audio-lbl--full, .idx__audio-lbl--short').forEach(el => {
      el.dataset.text = el.textContent.trim();
    });
  };

  // Sync language switches (MutationObserver + i18n:changed)
  const onLangChange = () => {
    tracks.forEach(t => {
      syncSourceForEntry(t, t === active);
      updateEntryProgress(t);
    });
    if (active && dockTitle) dockTitle.textContent = getTrackTitle(active);
    reserveAudioLabelWidths();
    syncMuteUI();
    syncTriggers();
  };
  document.addEventListener('i18n:changed', onLangChange);
  const langObs = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'attributes' && m.attributeName === 'lang') onLangChange();
    }
  });
  langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Deep-link support (?play=<slug>) for PR 2 /deep-dives/ hub — highlights & loads dock paused (ZERO autoplay)
  try {
    const playSlug = new URLSearchParams(window.location.search).get('play');
    if (playSlug && trackBySlug.has(playSlug.toLowerCase())) {
      const target = trackBySlug.get(playSlug.toLowerCase());
      syncSourceForEntry(target, false);
      openDockFor(target);
      target.node.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  } catch { /* ignore malformed URL */ }

  reserveAudioLabelWidths();
  syncMuteUI();
  syncTriggers();
  updateWhisper();
  return tracks.length;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initBriefAudio(), { once: true });
  } else {
    initBriefAudio();
  }
}
