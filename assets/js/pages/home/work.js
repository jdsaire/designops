/* home/work.js — Card silent video previews, mobile <768px status filter, and mobile swipe carousels (v1.8.6) */
function init() {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverDesktopMq = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
    : null;
  const mobileMq = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
  const isHoverDesktop = () => Boolean(hoverDesktopMq && hoverDesktopMq.matches);
  const isMobile = () => Boolean(mobileMq && mobileMq.matches);

  /* ── 1. Card Video Preview Controllers (Desktop Hover/Focus · Mobile Autoplay · Strictly Muted · Reduced-Motion Safe) ── */
  const videoCards = Array.from(document.querySelectorAll('.work-masonry-card--video, .secondary-card--video'));
  const videoControllers = [];
  const videoStopByCard = new Map();

  videoCards.forEach((videoCard) => {
    const videoEl = videoCard.querySelector('[data-card-video]');
    const videoBtn = videoCard.querySelector('[data-card-video-toggle]');
    if (!videoEl) return;

    const pauseKey = (videoBtn && videoBtn.dataset.i18nPause) || 'card_video_pause';
    const playKey = (videoBtn && videoBtn.dataset.i18nPlay) || 'card_video_play';
    let videoPauseLabel = (videoBtn && videoBtn.getAttribute('aria-label')) || 'Pause preview video';
    let videoPlayLabel = 'Play preview video';
    let userPausedVideo = reducedMotion;
    let userPlayedVideo = false;
    let videoPlaying = false;
    let videoInView = false;
    let isHovered = false;
    let isFocused = false;

    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.volume = 0;

    function syncVideoBtn() {
      if (!videoBtn) return;
      videoBtn.setAttribute('aria-pressed', String(!videoPlaying));
      videoBtn.setAttribute('aria-label', videoPlaying ? videoPauseLabel : videoPlayLabel);
    }

    function ensureVideoSrc() {
      if (videoEl.getAttribute('src') || !videoEl.dataset.videoSrc) return;
      videoEl.src = videoEl.dataset.videoSrc;
      videoEl.load();
    }

    function startVideo() {
      if (videoCard.hidden || getComputedStyle(videoCard).display === 'none') return;
      ensureVideoSrc();
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.volume = 0;
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    function stopVideo() {
      videoEl.pause();
      videoPlaying = false;
      videoCard.classList.remove('is-video-active');
      syncVideoBtn();
    }

    videoStopByCard.set(videoCard, stopVideo);
    syncVideoBtn();

    videoEl.addEventListener('playing', () => {
      videoPlaying = true;
      videoCard.classList.add('is-video-active');
      syncVideoBtn();
    });
    videoEl.addEventListener('pause', () => {
      videoPlaying = false;
      videoCard.classList.remove('is-video-active');
      syncVideoBtn();
    });

    videoCard.addEventListener('mouseenter', () => {
      isHovered = true;
      if (isHoverDesktop() && !reducedMotion && !userPausedVideo) startVideo();
    });
    videoCard.addEventListener('mouseleave', () => {
      isHovered = false;
      if (isHoverDesktop() && !isFocused && !userPlayedVideo) stopVideo();
    });
    videoCard.addEventListener('focusin', () => {
      isFocused = true;
      if (isHoverDesktop() && !reducedMotion && !userPausedVideo) startVideo();
    });
    videoCard.addEventListener('focusout', (e) => {
      if (e.relatedTarget && videoCard.contains(e.relatedTarget)) return;
      isFocused = false;
      if (isHoverDesktop() && !isHovered && !userPlayedVideo) stopVideo();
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
            if (!videoInView || videoCard.hidden) {
              userPlayedVideo = false;
              stopVideo();
            } else if (!isHoverDesktop() && !reducedMotion && !userPausedVideo) {
              startVideo();
            }
          });
        },
        { threshold: 0.25 }
      );
      playObserver.observe(videoCard);
    }

    if (videoBtn) {
      videoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (videoPlaying) {
          userPausedVideo = true;
          userPlayedVideo = false;
          stopVideo();
        } else {
          userPausedVideo = false;
          userPlayedVideo = true;
          startVideo();
        }
      });
    }

    videoControllers.push({
      updateLabels(dict) {
        if (dict[pauseKey]) videoPauseLabel = dict[pauseKey];
        if (dict[playKey]) videoPlayLabel = dict[playKey];
        syncVideoBtn();
      }
    });
  });

  /* ── 2. Mobile Horizontal Swipe Carousels + Pagination Dot Sync (#work 6 + #services 3) ── */
  function wireCarousel(trackSelector, dotsSelector) {
    const track = document.querySelector(trackSelector);
    const dotsWrap = document.querySelector(dotsSelector);
    if (!track || !dotsWrap) return () => {};
    const cards = Array.from(track.children);
    const dots = Array.from(dotsWrap.querySelectorAll('.carousel-dot'));
    if (!cards.length || !dots.length) return () => {};

    function syncActiveDot() {
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let bestIdx = -1;
      let bestDist = Infinity;
      cards.forEach((card, idx) => {
        if (card.hidden) return;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      dots.forEach((dot, idx) => {
        const active = idx === bestIdx && !cards[idx].hidden;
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
        if (!card || card.hidden) return;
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

    return syncActiveDot;
  }

  const syncWorkDots = wireCarousel('#work .masonry-stagger', '#work .work-dots');
  wireCarousel('#services .masonry-stagger--services', '#services .srv-dots');

  /* ── 3. Exclusive <768px Work Organism Status Filter (inherits /history/ .tl pattern) ── */
  const workTrack = document.querySelector('#work .masonry-stagger');
  const workCards = workTrack ? Array.from(workTrack.querySelectorAll('[data-work-card]')) : [];
  const workDots = Array.from(document.querySelectorAll('#work .work-dots .carousel-dot'));
  const filterSelect = document.querySelector('[data-work-filter-select]');
  const filterCountEl = document.querySelector('[data-work-filter-count]');
  let currentDict = null;

  function renderFilterCount() {
    if (!filterCountEl) return;
    const total = workCards.length;
    const visible = workCards.filter((card) => !card.hidden).length;
    const tmpl = (currentDict && currentDict.work_filter_count) || '{n} of {total}';
    filterCountEl.textContent = tmpl.replace('{n}', String(visible)).replace('{total}', String(total));
  }

  function applyWorkFilter(resetScroll) {
    if (!workCards.length) return;
    const selected = (filterSelect && filterSelect.value) || 'all';
    const effective = isMobile() ? selected : 'all';

    workCards.forEach((card, idx) => {
      const shouldHide = effective !== 'all' && card.dataset.status !== effective;
      card.hidden = shouldHide;
      if (shouldHide) {
        const stopFn = videoStopByCard.get(card);
        if (stopFn) stopFn();
      }
      if (workDots[idx]) workDots[idx].hidden = shouldHide;
    });

    renderFilterCount();

    if (resetScroll && workTrack) {
      workTrack.scrollTo({ left: 0, behavior: 'instant' });
    }
    syncWorkDots();
  }

  if (filterSelect) {
    filterSelect.addEventListener('change', () => applyWorkFilter(true));
  }
  if (mobileMq && typeof mobileMq.addEventListener === 'function') {
    mobileMq.addEventListener('change', () => applyWorkFilter(true));
  }
  applyWorkFilter(false);

  document.addEventListener('i18n:changed', (e) => {
    const dict = e && e.detail && e.detail.dict;
    if (!dict) return;
    currentDict = dict;
    renderFilterCount();
    videoControllers.forEach((ctrl) => ctrl.updateLabels(dict));
  });
}

export { init };
