/* core/brief-index.js — Canonical Page Index Chassis runtime (SR-8, v1.8.3).
   Wires every nav[data-idx] across Work Briefs, Services tracks, Design System, and future pages:
   - auto-inserts a 0px flow sentinel immediately before nav[data-idx] for oscillation-free .is-stuck;
   - pre-lights entry 0 on load so the index never renders inactive above the fold, updating aria-current="true"
     and the <768px <select> as targets cross the upper-third scrollspy probe;
   - normalizes <select> option labels to UPPERCASE "NN · LABEL" matching Design System index typography;
   - tracks horizontal rail overflow (has-overflow / at-scroll-end) and centers active tablet item if needed;
   - syncs navbar hide/show (html.idx-nav-off), dynamic --idx-h scroll-padding-top, and [data-idx-end] auto-fold. */
import { init as initBriefHero } from './brief-hero.js';

export function init() {
  initBriefHero();
  const nav = document.getElementById('navbar') || document.querySelector('.nav');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('nav[data-idx]').forEach(root => {
    const list = root.querySelector('.idx__list');
    const select = root.querySelector('.idx__select');
    if (!list) return;
    const links = [...list.querySelectorAll('a[href^="#"]')];
    if (!links.length) return;

    const targets = links.map(a => document.getElementById(a.getAttribute('href').slice(1)));
    const heads = targets.map(t => t && (document.getElementById(t.getAttribute('aria-labelledby') || '') || t.querySelector('h2, h3') || t));
    const end = document.querySelector('[data-idx-end], [data-brief-end], [data-srv-funnel-end]');

    let sentinel = root.previousElementSibling;
    if (!sentinel || !sentinel.hasAttribute('data-idx-sentinel')) {
      sentinel = document.createElement('div');
      sentinel.setAttribute('data-idx-sentinel', '');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.cssText = 'height:0;margin:0;padding:0;border:0;pointer-events:none';
      root.before(sentinel);
    }

    root.style.setProperty('--idx-n', links.length);
    root.dataset.idxTier = links.length <= 4 ? 'sm' : links.length <= 6 ? 'md' : 'lg';
    document.documentElement.classList.add('has-idx');
    heads.forEach(h => { if (h && !h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); });

    let current = -2;
    let ticking = false;
    let listTicking = false;

    const label = a => {
      const n = (a.querySelector('.idx__n')?.textContent || '').replace(/[\s·]+$/, '').trim();
      const t = (a.querySelector('.idx__t')?.textContent || '').trim();
      const lang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
      return (n ? `${n} · ${t}` : t).toLocaleUpperCase(lang);
    };

    function reserve() {
      list.querySelectorAll('.idx__t').forEach(t => { t.dataset.text = t.textContent; });
    }

    function options() {
      if (!select) return;
      links.forEach((a, i) => {
        let o = select.querySelector(`option[data-idx-i="${i}"]`);
        if (!o) {
          o = document.createElement('option');
          o.dataset.idxI = String(i);
          o.value = a.getAttribute('href') || '';
          select.appendChild(o);
        }
        o.textContent = label(a);
      });
    }

    function syncOverflow() {
      listTicking = false;
      const over = list.scrollWidth > list.clientWidth + 4;
      root.classList.toggle('has-overflow', over);
      root.classList.toggle('at-scroll-end', !over || list.scrollLeft + list.clientWidth >= list.scrollWidth - 4);
    }

    function centerActiveInRail(i) {
      if (list.scrollWidth <= list.clientWidth + 2) return;
      const li = links[i]?.closest('li');
      if (!li) return;
      const leftTarget = Math.max(0, li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2);
      list.scrollTo({ left: leftTarget, behavior: reduce.matches ? 'auto' : 'smooth' });
    }

    function measure() {
      document.documentElement.style.setProperty('--idx-h', root.offsetHeight + 'px');
      syncOverflow();
    }

    function go(i) {
      const t = targets[i];
      const h = heads[i];
      if (!t) return;
      t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', links[i].getAttribute('href')); } catch (e) {}
      if (h) h.focus({ preventScroll: true });
    }

    function update() {
      ticking = false;
      const probe = innerHeight / 3;
      let k = 0;
      targets.forEach((t, i) => {
        if (t && t.getBoundingClientRect().top <= probe) k = i;
      });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
        for (let i = targets.length - 1; i >= 0; i--) {
          const t = targets[i];
          if (t && t.getBoundingClientRect().top < innerHeight) {
            k = Math.max(k, i);
            break;
          }
        }
      }
      if (k !== current) {
        const firstPaint = current === -2;
        current = k;
        links.forEach((a, i) => {
          if (i === k) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
        if (select) select.selectedIndex = Math.max(0, k);
        if (!firstPaint) centerActiveInRail(k);
      }

      const navH = nav ? nav.offsetHeight : 0;
      const stuck = sentinel.getBoundingClientRect().top <= navH + 1;
      root.classList.toggle('is-stuck', stuck);

      if (end) {
        const chromeTop = nav && !nav.classList.contains('nav--hidden') ? nav.getBoundingClientRect().bottom : 0;
        const et = end.getBoundingClientRect().top;
        const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        const threshold = end.offsetHeight < 24 ? Math.max(chromeTop + root.offsetHeight, probe) : innerHeight * 0.55;
        root.classList.toggle('is-done', et <= threshold || (atEnd && et < innerHeight));
      }
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    links.forEach((a, i) => a.addEventListener('click', () => {
      const h = heads[i];
      if (h) setTimeout(() => h.focus({ preventScroll: true }), 0);
    }));
    if (select) select.addEventListener('change', () => go(select.selectedIndex));

    list.addEventListener('scroll', () => {
      if (!listTicking) {
        listTicking = true;
        requestAnimationFrame(syncOverflow);
      }
    }, { passive: true });

    if (nav) {
      const sync = () => document.documentElement.classList.toggle('idx-nav-off', nav.classList.contains('nav--hidden'));
      new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
      sync();
    }

    document.addEventListener('i18n:changed', () => {
      reserve();
      options();
      measure();
      update();
    });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });

    reserve();
    options();
    measure();
    update();
  });
}
