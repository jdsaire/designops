/* core/brief-audio.js — Audio Deep Dive player runtime contract for Work Briefs (#106 Phase 2).
   Resolves locale-safe MP3 paths through rootPrefix from core/paths.js so depth 2 (/work/<slug>/)
   and depth 3 (/en/work/<slug>/) never rely on hardcoded ../../ segments.
   Remains dormant when no [data-brief-audio] container is present on the page (SR-1 safe:
   textContent and setAttribute only, zero innerHTML). */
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

function wireContainer(container) {
  if (container.dataset.audioInit === 'true') return;
  container.dataset.audioInit = 'true';

  const slug = container.dataset.audioSlug || '';
  const audio = container.querySelector('audio');
  const playBtn = container.querySelector('[data-audio-play]');
  const speedBtn = container.querySelector('[data-audio-speed]');
  const scrub = container.querySelector('[data-audio-scrub]');
  const timeEl = container.querySelector('[data-audio-time]');
  const statusEl = container.querySelector('[data-audio-status]');

  if (!slug || !audio || !playBtn) return;

  audio.setAttribute('preload', 'none');
  let speedIdx = 0;

  const updateTime = () => {
    const cur = audio.currentTime || 0;
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (timeEl) {
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    }
    if (scrub && dur > 0) {
      scrub.value = String(Math.min(100, Math.max(0, (cur / dur) * 100)));
      scrub.setAttribute('aria-valuetext', `${formatTime(cur)} of ${formatTime(dur)}`);
    }
  };

  const setPlayingState = (playing) => {
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    const labelPause = container.dataset.labelPause || 'Pause';
    const labelPlay = container.dataset.labelPlay || 'Play';
    playBtn.textContent = playing ? labelPause : labelPlay;
  };

  const showUnavailable = () => {
    setPlayingState(false);
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = container.dataset.labelUnavailable || 'Audio unavailable right now.';
    }
  };

  const syncSource = () => {
    const nextSrc = resolveAudioSrc(slug, currentLang());
    if (audio.getAttribute('src') !== nextSrc) {
      const wasPlaying = !audio.paused;
      audio.pause();
      audio.setAttribute('src', nextSrc);
      audio.load();
      setPlayingState(false);
      if (statusEl) statusEl.hidden = true;
      updateTime();
      if (wasPlaying) {
        audio.play().then(() => setPlayingState(true)).catch(showUnavailable);
      }
    }
  };

  syncSource();
  updateTime();

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        if (statusEl) statusEl.hidden = true;
        setPlayingState(true);
      }).catch(showUnavailable);
    } else {
      audio.pause();
      setPlayingState(false);
    }
  });

  if (speedBtn) {
    speedBtn.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const rate = SPEEDS[speedIdx];
      audio.playbackRate = rate;
      speedBtn.textContent = `${rate}x`;
      speedBtn.setAttribute('aria-label', `Playback speed ${rate}x`);
    });
  }

  if (scrub) {
    scrub.addEventListener('input', () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (dur > 0) {
        audio.currentTime = (Number(scrub.value) / 100) * dur;
        updateTime();
      }
    });
    scrub.addEventListener('keydown', (evt) => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (dur <= 0) return;
      if (evt.key === 'ArrowLeft') {
        evt.preventDefault();
        audio.currentTime = Math.max(0, audio.currentTime - 5);
        updateTime();
      } else if (evt.key === 'ArrowRight') {
        evt.preventDefault();
        audio.currentTime = Math.min(dur, audio.currentTime + 5);
        updateTime();
      } else if (evt.key === 'Home') {
        evt.preventDefault();
        audio.currentTime = 0;
        updateTime();
      } else if (evt.key === 'End') {
        evt.preventDefault();
        audio.currentTime = dur;
        updateTime();
      }
    });
  }

  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('loadedmetadata', updateTime);
  audio.addEventListener('ended', () => setPlayingState(false));
  audio.addEventListener('error', showUnavailable);

  const observer = new MutationObserver((mutations) => {
    for (const mut of mutations) {
      if (mut.type === 'attributes' && mut.attributeName === 'lang') {
        syncSource();
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

export function initBriefAudio(root = document) {
  const nodes = root.querySelectorAll('[data-brief-audio]');
  if (!nodes.length) return 0;
  nodes.forEach(wireContainer);
  return nodes.length;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initBriefAudio(), { once: true });
  } else {
    initBriefAudio();
  }
}
