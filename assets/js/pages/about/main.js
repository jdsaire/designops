/* pages/about/main.js — History page entry (v1.9.0).
   Wires i18n, theme, progress, navbar chrome, legal dialogs, SR-8 sticky index chassis (brief-index.js),
   Hero 1 ambient motion toggle, Portal Hero sec-history.mp4 video control, Evolution 2-tier timeline,
   Dashboard build-jump pills, manifest/legacy carousels, and display title fitting. */
import { init as initI18n, swapLang, setPage } from '../../core/i18n.js';
import { init as initTheme }     from '../../core/theme.js';
import { init as initProgress }  from '../../core/progress.js';
import { init as initNavChrome } from '../../core/navchrome.js';
import { init as initLegal }     from '../../core/legal.js';
import { init as initBriefIdx }  from '../../core/brief-index.js';
import { init as initEvolution } from './evolution.js';
import { init as initDecoration } from '../../core/decoration.js';
import { init as initSlides, sessionStore } from '../../core/carousel.js';
import { init as initSlogan }    from './slogan.js';

setPage('history/i18n/history');

function initHeroAndPortalMotion() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dict = null;

  const hero = document.querySelector('.arc-hero--lab');
  const heroBtn = document.getElementById('labHeroPause');
  let heroPaused = reduced;

  function labelFor(btn, paused, defPause, defPlay) {
    if (!btn) return;
    const pk = btn.getAttribute('data-i18n-pause');
    const plk = btn.getAttribute('data-i18n-play');
    const pTxt = (dict && pk && dict[pk]) || defPause;
    const plTxt = (dict && plk && dict[plk]) || defPlay;
    btn.setAttribute('aria-pressed', String(paused));
    btn.setAttribute('aria-label', paused ? plTxt : pTxt);
  }

  function syncHero() {
    if (!hero) return;
    hero.classList.toggle('is-motion-paused', heroPaused);
    labelFor(heroBtn, heroPaused, 'Pause background motion', 'Play background motion');
  }

  if (heroBtn) {
    heroBtn.addEventListener('click', () => {
      heroPaused = !heroPaused;
      syncHero();
    });
  }

  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(entries => {
      hero.classList.toggle('is-offscreen', !entries[0]?.isIntersecting);
    }, { threshold: 0.05 }).observe(hero);
  }

  document.addEventListener('i18n:changed', e => {
    dict = e.detail && e.detail.dict;
    syncHero();
  });

  syncHero();
}

function initDashboardJumps() {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-tl-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tl-jump');
      const panel = targetId && document.getElementById(targetId);
      const item = panel ? panel.closest('.jr-item') : null;
      if (!item) return;
      const tlRoot = item.closest('[data-tl]');
      if (tlRoot) {
        tlRoot.dispatchEvent(new CustomEvent('tl:set-filter', { detail: { filter: 'all' } }));
      }
      if (!item.classList.contains('is-open')) {
        item.querySelector('.timeline__toggle')?.click();
      }
      item.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      item.classList.add('is-jump-highlight');
      setTimeout(() => item.classList.remove('is-jump-highlight'), 1400);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initI18n();
  initTheme();
  initProgress();
  initNavChrome({ swapLang });
  initLegal({ swapLang });
  initBriefIdx();
  initEvolution();
  initSlides({ store: sessionStore('about:ui') });
  initSlogan();
  initDecoration();
  initHeroAndPortalMotion();
  initDashboardJumps();
});

