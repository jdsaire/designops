/* core/navchrome.js — shared nav behaviour for all five pages.

   Consolidates the chrome that used to live in home/nav.js + home/overlay.js
   and in each brief's inline nav script:
     · cross-document href rewrite (data-nav-link # anchors, data-nav-work briefs)
     · hide-on-scroll bar (returns on upscroll AND on focus-within — P-6c)
     · language-panel disclosure (aria-expanded + Escape/focus-return — P-6b),
       resolving EITHER id pair (langBtn/… on Home, briefLangBtn/… on briefs)
     · Work dropdown disclosure (desktop) + nested Work disclosure (overlay)
     · mobile overlay open/close + in-overlay language control

   Every DOM lookup is guarded: the module runs unchanged on a page with no
   overlay, no hamburger, no #navbar, and no Work dropdown. The single behaviour
   that differs per page — the i18n engine — is injected via opts.swapLang, so
   this module imports neither Home's module engine nor a brief's inline one. */

import { localePrefix } from './paths.js';

function init(opts) {
  opts = opts || {};
  const swapLang = typeof opts.swapLang === 'function' ? opts.swapLang : null;

  /* ── Cross-document href rewrite (idempotent; derives from data-* + locale depth). ──
     localePrefix ('' | '../' | '../../') comes from paths.js, keeping links inside
     the active locale (/ for EN, /es/ for ES):
       data-nav-link  ('#top')            → localePrefix + value
       data-nav-page  ('history/')        → localePrefix + value          (page routes)
       data-nav-work  ('<slug>/')         → localePrefix + 'work/' + value (brief routes)
     Each href is recomputed from the immutable data-* attribute, never from
     the current href, so running init() twice yields identical hrefs. */
  document.querySelectorAll('[data-nav-link]').forEach(a => {
    if (a.tagName === 'A') a.setAttribute('href', localePrefix + a.getAttribute('data-nav-link'));
  });
  document.querySelectorAll('[data-nav-page]').forEach(a => {
    if (a.tagName === 'A') a.setAttribute('href', localePrefix + a.getAttribute('data-nav-page'));
  });
  document.querySelectorAll('[data-nav-work]').forEach(a => {
    if (a.tagName === 'A') a.setAttribute('href', localePrefix + 'work/' + a.getAttribute('data-nav-work'));
  });

  /* ── Current page, in the mobile overlay (visibility of system status). ──
     Runs after the href rewrite above, so every link carries its final path.
     Distinguishes exact query params when authored so contact/ does not falsely
     highlight contact/?service=* subitems. */
  (function markCurrent() {
    const here = location.pathname.replace(/index\.html$/, '');
    document.querySelectorAll('.nav__overlay-link[href], .nav__overlay-subitem[href]').forEach(a => {
      let url;
      try { url = new URL(a.getAttribute('href'), location.href); }
      catch (e) { return; }
      const target = url.pathname.replace(/index\.html$/, '');
      if (target !== here) return;
      if (url.search && url.search !== location.search) return;
      a.classList.add('is-current');
      a.setAttribute('aria-current', 'page');
    });
  })();

  /* ── Hide-on-scroll bar (P-6c focus-within return). Needs #navbar. ── */
  const nav = document.getElementById('navbar');
  if (nav) {
    const HIDE_AFTER = 120;
    const SHOW_AFTER = 8;
    const menuOverlay = document.getElementById('navOverlay');
    let lastScroll = Math.max(0, window.scrollY), travel = 0, ticking = false;
    function onScroll() {
      const cur = Math.max(0, window.scrollY);
      const delta = cur - lastScroll;
      lastScroll = cur;
      if (menuOverlay && menuOverlay.classList.contains('nav__overlay--open')) {
        travel = 0; nav.classList.remove('nav--hidden'); ticking = false; return;
      }
      if (delta === 0) { ticking = false; return; }
      if ((delta > 0) !== (travel > 0)) travel = 0;
      travel += delta;
      const keepVisible = nav.contains(document.activeElement);
      if (travel <= -SHOW_AFTER || cur <= 80 || keepVisible) nav.classList.remove('nav--hidden');
      else if (travel >= HIDE_AFTER && cur > 80) nav.classList.add('nav--hidden');
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    nav.addEventListener('focusin', () => nav.classList.remove('nav--hidden'));
  }

  /* ── A small disclosure helper mirroring tagfilter.js's contract. ── */
  function wireDisclosure(trigger, menu, onOutside, initialOpen) {
    if (!trigger || !menu) return null;
    function setOpen(open) {
      trigger.setAttribute('aria-expanded', String(open));
      if (open) { menu.hidden = false; } else { menu.hidden = true; }
    }
    setOpen(!!initialOpen);
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = trigger.getAttribute('aria-expanded') === 'true';
      if (onOutside) onOutside();
      setOpen(!open);
    });
    menu.addEventListener('click', (e) => e.stopPropagation());
    return { setOpen, trigger, menu };
  }

  const disclosures = [];
  function closeAllExcept(keep) {
    disclosures.forEach(d => { if (d && d !== keep) d.setOpen(false); });
  }

  /* ── Language-panel disclosure (Home ids OR brief ids). ── */
  const langBtn   = document.getElementById('langBtn')   || document.getElementById('briefLangBtn');
  const langPanel = document.getElementById('langPanel') || document.getElementById('briefLangPanel');
  const langLabel = document.getElementById('langLabel') || document.getElementById('briefLangLabel');
  const langSel   = langBtn ? langBtn.closest('.nav__lang') : null;

  function setLangActive(root, lang) {
    if (!root) return;
    root.querySelectorAll('.nav__lang-option, .nav__overlay-lang-option').forEach(b => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('nav__lang-option--active', on && b.classList.contains('nav__lang-option'));
      b.classList.toggle('nav__overlay-lang-option--active', on && b.classList.contains('nav__overlay-lang-option'));
      if (b.tagName === 'A') {
        if (on) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      } else {
        b.setAttribute('aria-selected', String(on));
      }
    });
  }

  const docEl = document.documentElement;
  let curLang = (docEl.getAttribute('data-lang') === 'ES' || docEl.getAttribute('lang') === 'es') ? 'ES' : 'EN';

  let langDisc = null;
  if (langBtn && langPanel && langSel) {
    langDisc = {
      setOpen(open) {
        langSel.classList.toggle('nav__lang--panel-open', open);
        langBtn.setAttribute('aria-expanded', String(open));
      }
    };
    disclosures.push(langDisc);
    langBtn.setAttribute('aria-expanded', 'false');
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = langSel.classList.contains('nav__lang--panel-open');
      closeAllExcept(langDisc);
      langDisc.setOpen(!open);
    });
    langSel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') { langDisc.setOpen(false); langBtn.focus(); }
    });
  }

  function onLangOptionClick(e, opt) {
    const targetLang = opt.dataset.lang;
    if (!targetLang) return;
    if (opt.tagName === 'A' && opt.getAttribute('href')) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      try { localStorage.setItem('jds-lang', targetLang); } catch (err) {}
      closeAllExcept(null);
      if (langDisc) langDisc.setOpen(false);
      closeOverlay();
      if (targetLang === curLang) return;
      const dest = new URL(opt.getAttribute('href'), location.href);
      if (location.search && !dest.search) dest.search = location.search;
      if (location.hash && !dest.hash) dest.hash = location.hash;
      location.assign(dest.href);
      return;
    }
    setLang(targetLang);
    if (langDisc) langDisc.setOpen(false);
  }

  if (langPanel) {
    if (langLabel) langLabel.textContent = curLang;
    setLangActive(langPanel, curLang);
    langPanel.addEventListener('click', (e) => e.stopPropagation());
    langPanel.querySelectorAll('.nav__lang-option').forEach(opt => {
      opt.addEventListener('click', (e) => onLangOptionClick(e, opt));
    });
  }

  /* One place to reflect a language change across every language control. */
  function setLang(lang) {
    curLang = lang;
    if (langLabel) langLabel.textContent = lang;
    if (langPanel) setLangActive(langPanel, lang);
    const overlayLang = document.getElementById('overlayLang');
    if (overlayLang) setLangActive(overlayLang, lang);
    const overlayLangLabel = document.getElementById('overlayLangLabel');
    if (overlayLangLabel) overlayLangLabel.textContent = lang;
    if (swapLang) swapLang(lang);
  }

  /* ── Desktop 3-group dropdowns (Briefs · Services · About). ── */
  [
    ['workTrigger', 'workMenu'],
    ['servicesTrigger', 'servicesMenu'],
    ['aboutTrigger', 'aboutMenu'],
  ].forEach(([triggerId, menuId]) => {
    const trigger = document.getElementById(triggerId);
    const menu = document.getElementById(menuId);
    let disc = null;
    disc = wireDisclosure(trigger, menu, () => closeAllExcept(disc));
    if (!disc) return;
    disclosures.push(disc);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'Esc') { disc.setOpen(false); trigger.focus(); }
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => disc.setOpen(false)));
  });

  /* ── Theme and language: the same disclosure, in the bar and in the phone menu (PR #46). ── */
  document.querySelectorAll('[data-nav-menu]').forEach(trigger => {
    let disc = null;
    disc = wireDisclosure(trigger, document.getElementById(trigger.getAttribute('aria-controls')), () => closeAllExcept(disc));
    if (!disc) return;
    disclosures.push(disc);
    disc.menu.querySelectorAll('button, a').forEach(b => b.addEventListener('click', () => disc.setOpen(false)));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const open = disclosures.find(d => d && d.trigger && d.trigger.getAttribute('aria-expanded') === 'true');
    if (open) { open.setOpen(false); open.trigger.focus(); }
  });

  /* Outside-click closes every open disclosure. */
  document.addEventListener('click', () => closeAllExcept(null));

  /* ── Mobile overlay + in-overlay controls. ── */
  const hamburger    = document.getElementById('hamburger');
  const overlay      = document.getElementById('navOverlay');
  const overlayClose = document.getElementById('overlayClose');

  const overlayAccordions = [
    ['overlayWorkTrigger', 'overlayWorkMenu'],
    ['overlayServicesTrigger', 'overlayServicesMenu'],
    ['overlayAboutTrigger', 'overlayAboutMenu'],
  ].map(([triggerId, menuId]) => ({
    trigger: document.getElementById(triggerId),
    menu: document.getElementById(menuId),
  })).filter(pair => pair.trigger && pair.menu);

  function syncOverlayAccordions() {
    overlayAccordions.forEach(({ trigger, menu }) => {
      const hasCurrent = Boolean(menu.querySelector('.is-current'));
      trigger.setAttribute('aria-expanded', String(hasCurrent));
      menu.hidden = !hasCurrent;
    });
  }

  function nameAsClose(on) {
    if (!hamburger || !overlayClose) return;
    if (on) hamburger.setAttribute('aria-labelledby', 'overlayClose');
    else hamburger.removeAttribute('aria-labelledby');
  }
  function closeOverlay() {
    if (!overlay) return;
    closeAllExcept(null);
    overlay.classList.remove('nav__overlay--open');
    nameAsClose(false);
    if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); hamburger.classList.remove('nav__hamburger--open'); }
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function openOverlay() {
    if (!overlay) return;
    syncOverlayAccordions();
    overlay.classList.add('nav__overlay--open');
    if (nav) nav.classList.remove('nav--hidden');
    if (hamburger) { hamburger.setAttribute('aria-expanded', 'true'); hamburger.classList.add('nav__hamburger--open'); }
    nameAsClose(true);
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  if (hamburger && overlay) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (overlay.classList.contains('nav__overlay--open')) closeOverlay(); else openOverlay();
    });
  }
  if (overlayClose) overlayClose.addEventListener('click', closeOverlay);
  const mqMobile = window.matchMedia('(max-width:767px)');
  mqMobile.addEventListener('change', (e) => { if (!e.matches) closeOverlay(); });
  if (overlay) {
    syncOverlayAccordions();
    overlayAccordions.forEach(({ trigger, menu }) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
        overlayAccordions.forEach((other) => {
          if (other.menu === menu) return;
          other.trigger.setAttribute('aria-expanded', 'false');
          other.menu.hidden = true;
        });
        trigger.setAttribute('aria-expanded', String(willOpen));
        menu.hidden = !willOpen;
      });
    });

    /* Flat links and submenu items close the overlay on navigation. */
    overlay.querySelectorAll('.nav__overlay-link, .nav__overlay-subitem, .nav__drawer-feedback').forEach(el => {
      el.addEventListener('click', () => { if (el.tagName === 'A') closeOverlay(); });
    });

    /* In-overlay language control. */
    const overlayLang = document.getElementById('overlayLang');
    if (overlayLang) {
      setLangActive(overlayLang, curLang);
      const overlayLangLabel = document.getElementById('overlayLangLabel');
      if (overlayLangLabel) overlayLangLabel.textContent = curLang;
      overlayLang.querySelectorAll('.nav__overlay-lang-option').forEach(opt => {
        opt.addEventListener('click', (e) => onLangOptionClick(e, opt));
      });
    }
  }
}

export { init };
