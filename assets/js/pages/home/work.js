/* home/work.js — Main masonry ambient motion controls and mobile swipe carousels (v1.7.0) */
function init() {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Masonry Card Ambient Pause/Play Toggle (44x44 overlay button) ── */
  const cardMotionButtons = Array.from(document.querySelectorAll('[data-card-motion-toggle]'));
  const cardsWithAmbient = Array.from(document.querySelectorAll('.work-masonry-card--ambient'));
  let cardsPaused = reducedMotion;
  let pauseLabel = 'Pause ambient card motion';
  let playLabel = 'Play ambient card motion';

  function syncCardMotionUI() {
    cardsWithAmbient.forEach((c) => c.classList.toggle('is-motion-paused', cardsPaused));
    cardMotionButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(cardsPaused));
      btn.setAttribute('aria-label', cardsPaused ? playLabel : pauseLabel);
    });
  }

  syncCardMotionUI();

  /* ── 1b. Card 01 Video Preview Controller (Desktop Hover · Mobile Autoplay) ── */
  const videoCard = document.querySelector('.work-masonry-card--video');
  const videoEl = videoCard ? videoCard.querySelector('[data-card-video]') : null;
  const videoBtn = videoCard ? videoCard.querySelector('[data-card-video-toggle]') : null;
  let videoPauseLabel = 'Pause AccreditaPass preview video';
  let videoPlayLabel = 'Play AccreditaPass preview video';
  const mqDesktopHover = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
    : { matches: false };
  let userPausedVideo = reducedMotion;
  let videoPlaying = false;
  let videoInView = false;

  function syncVideoBtn() {
    if (!videoBtn) return;
    videoBtn.setAttribute('aria-pressed', String(!videoPlaying));
    videoBtn.setAttribute('aria-label', videoPlaying ? videoPauseLabel : videoPlayLabel);
  }

  function ensureVideoSrc() {
    if (!videoEl || videoEl.getAttribute('src') || !videoEl.dataset.videoSrc) return;
    videoEl.src = videoEl.dataset.videoSrc;
    videoEl.load();
  }

  function startVideo() {
    if (!videoEl) return;
    ensureVideoSrc();
    videoEl.muted = true;
    const p = videoEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  function stopVideo() {
    if (!videoEl) return;
    videoEl.pause();
    videoPlaying = false;
    syncVideoBtn();
  }

  if (videoCard && videoEl) {
    syncVideoBtn();
    videoEl.addEventListener('playing', () => {
      videoPlaying = true;
      videoCard.classList.add('is-video-active');
      syncVideoBtn();
    });
    videoEl.addEventListener('pause', () => {
      videoPlaying = false;
      syncVideoBtn();
    });

    if ('IntersectionObserver' in window) {
      const preloadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            ensureVideoSrc();
            preloadObserver.disconnect();
          }
        },
        { rootMargin: '250px 0px' }
      );
      preloadObserver.observe(videoCard);

      const playObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            videoInView = entry.isIntersecting;
            if (mqDesktopHover.matches) return;
            if (videoInView && !reducedMotion && !userPausedVideo) startVideo();
            else if (!videoInView) stopVideo();
          });
        },
        { threshold: 0.35 }
      );
      playObserver.observe(videoCard);
    }

    videoCard.addEventListener('mouseenter', () => {
      if (mqDesktopHover.matches && !reducedMotion && !userPausedVideo) startVideo();
    });
    videoCard.addEventListener('mouseleave', () => {
      if (mqDesktopHover.matches && !videoCard.contains(document.activeElement)) stopVideo();
      else if (mqDesktopHover.matches) stopVideo();
    });
    videoCard.addEventListener('focusin', () => {
      if (mqDesktopHover.matches && !reducedMotion && !userPausedVideo) startVideo();
    });
    videoCard.addEventListener('focusout', (e) => {
      if (mqDesktopHover.matches && (!e.relatedTarget || !videoCard.contains(e.relatedTarget))) stopVideo();
    });

    if (videoBtn) {
      videoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (videoPlaying) {
          userPausedVideo = true;
          stopVideo();
        } else {
          userPausedVideo = false;
          startVideo();
        }
      });
    }
  }

  document.addEventListener('i18n:changed', (e) => {
    const dict = e && e.detail && e.detail.dict;
    if (!dict) return;
    if (dict.card_motion_pause) pauseLabel = dict.card_motion_pause;
    if (dict.card_motion_play) playLabel = dict.card_motion_play;
    if (dict.card_video_pause) videoPauseLabel = dict.card_video_pause;
    if (dict.card_video_play) videoPlayLabel = dict.card_video_play;
    syncCardMotionUI();
    syncVideoBtn();
  });

  cardMotionButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      cardsPaused = !cardsPaused;
      syncCardMotionUI();
    });
  });

  /* ── 2. Mobile Horizontal Swipe Carousels + Pagination Dot Sync (#work 6 + #services 3) ── */
  function wireCarousel(trackSelector, dotsSelector) {
    const track = document.querySelector(trackSelector);
    const dotsWrap = document.querySelector(dotsSelector);
    if (!track || !dotsWrap) return;
    const cards = Array.from(track.children);
    const dots = Array.from(dotsWrap.querySelectorAll('.carousel-dot'));
    if (!cards.length || !dots.length) return;

    function syncActiveDot() {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      cards.forEach((card, idx) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      dots.forEach((dot, idx) => {
        const active = idx === bestIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    let scrollTimer;
    track.addEventListener(
      'scroll',
      () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(syncActiveDot, 45);
      },
      { passive: true }
    );

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        const card = cards[idx];
        if (!card) return;
        const leftTarget = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
        track.scrollTo({
          left: Math.max(0, leftTarget),
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
        dots.forEach((d, i) => {
          const active = i === idx;
          d.classList.toggle('is-active', active);
          d.setAttribute('aria-selected', String(active));
        });
      });
    });
  }

  wireCarousel('#work .masonry-stagger', '#work .work-dots');
  wireCarousel('#services .masonry-stagger--services', '#services .srv-dots');
}

export { init };
