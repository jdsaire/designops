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

  document.addEventListener('i18n:changed', (e) => {
    const dict = e && e.detail && e.detail.dict;
    if (!dict) return;
    if (dict.card_motion_pause) pauseLabel = dict.card_motion_pause;
    if (dict.card_motion_play) playLabel = dict.card_motion_play;
    syncCardMotionUI();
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
