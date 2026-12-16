/* pages/services/funnel.js — Shared interactive conversion funnel runtime for /services/<track>/ subpages.
   Wires four progressive-disclosure organisms without framework dependencies:
   1) nav[data-srv-funnel]: sticky funnel rail with desktop scrollspy, mobile <select> picker synced on i18n:changed,
      2px funnel progress fill, navbar hide-offset mirroring (html.srv-nav-off), and auto-fold at [data-srv-funnel-end].
   2) [data-srv-story]: interactive 3-scene storytelling storyboard (tabs, clickable scene cards, prev/next, keyboard).
   3) [data-srv-relay]: interactive 4-stage delivery relay stepper (clickable numbered nodes, track fill, next-stage CTA).
   4) main details.srv-reveal: inline accordion <=1023px / Brief 03 Act 01 non-blocking right panel >=1024px. */

export function init() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  initStickyFunnel(reduce);
  initStoryboards();
  initRelays();
  initProofReels(reduce);
  initRevealPanels();
}

function initStickyFunnel(reduce) {
  const nav = document.getElementById('navbar') || document.querySelector('.nav');

  document.querySelectorAll('nav[data-srv-funnel]').forEach((root) => {
    const links = [...root.querySelectorAll('.srv-funnel__steps a[href^="#"]')];
    const select = root.querySelector('.srv-funnel__select');
    const fill = root.querySelector('.srv-funnel__progress i');
    const sentinel = root.previousElementSibling && root.previousElementSibling.hasAttribute('data-srv-funnel-sentinel')
      ? root.previousElementSibling
      : null;
    const endTarget = document.querySelector('[data-srv-funnel-end]');
    if (!links.length) return;

    const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    const heads = targets.map((t) =>
      t && (document.getElementById(t.getAttribute('aria-labelledby') || '') || t.querySelector('h2, h3') || t),
    );
    heads.forEach((h) => {
      if (h && !h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    });

    let activeIdx = -2;
    let ticking = false;

    const stepLabel = (a) => {
      const n = a.querySelector('.srv-funnel__n')?.textContent?.trim() || '';
      const t = a.querySelector('.srv-funnel__t')?.textContent?.trim() || '';
      return n ? `${n} · ${t}` : t;
    };

    function syncOptions() {
      if (!select) return;
      links.forEach((a, i) => {
        let opt = select.querySelector(`option[data-funnel-opt="${i}"]`);
        if (!opt) {
          opt = document.createElement('option');
          opt.dataset.funnelOpt = String(i);
          opt.value = a.getAttribute('href') || '';
          select.appendChild(opt);
        }
        opt.textContent = stepLabel(a);
      });
    }

    function go(i) {
      const target = targets[i];
      const heading = heads[i];
      if (!target) return;
      target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      try {
        history.replaceState(null, '', links[i].getAttribute('href'));
      } catch {}
      if (heading) heading.focus({ preventScroll: true });
    }

    function update() {
      ticking = false;
      const probe = innerHeight * 0.36;
      let k = -1;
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
      if (k !== activeIdx) {
        activeIdx = k;
        links.forEach((a, i) => {
          if (i === k) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
        if (select) select.selectedIndex = Math.max(0, k);
      }

      const navH = nav ? nav.offsetHeight : 0;
      const stuck = sentinel
        ? sentinel.getBoundingClientRect().bottom <= navH + 1
        : root.getBoundingClientRect().top <= navH + 1;
      root.classList.toggle('is-stuck', stuck);

      if (endTarget) {
        const er = endTarget.getBoundingClientRect();
        const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        const done = er.top <= innerHeight * 0.55 || (atBottom && er.top < innerHeight);
        root.classList.toggle('is-done', done);
      }

      if (fill) {
        const first = targets[0];
        const last = targets[targets.length - 1];
        if (first && last) {
          const startY = first.getBoundingClientRect().top + scrollY;
          const endY = last.getBoundingClientRect().bottom + scrollY - innerHeight * 0.55;
          const pct = endY > startY ? Math.min(1, Math.max(0, (scrollY - startY + probe) / (endY - startY + probe))) : 0;
          fill.style.transform = `scaleX(${pct.toFixed(4)})`;
        }
      }
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    links.forEach((a, i) => {
      a.addEventListener('click', () => {
        const heading = heads[i];
        if (heading) setTimeout(() => heading.focus({ preventScroll: true }), 0);
      });
    });

    if (select) {
      select.addEventListener('change', () => go(select.selectedIndex));
    }

    if (nav) {
      const syncNavHidden = () =>
        document.documentElement.classList.toggle('srv-nav-off', nav.classList.contains('nav--hidden'));
      new MutationObserver(syncNavHidden).observe(nav, { attributes: true, attributeFilter: ['class'] });
      syncNavHidden();
    }

    document.addEventListener('i18n:changed', () => {
      syncOptions();
      onScroll();
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    syncOptions();
    update();
  });
}

function initStoryboards() {
  document.querySelectorAll('[data-srv-story]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-story-tab]')];
    const visuals = [...root.querySelectorAll('[data-story-visual]')];
    const panels = [...root.querySelectorAll('[data-story-panel]')];
    const cards = [...root.querySelectorAll('[data-story-card]')];
    const prevBtn = root.querySelector('[data-story-prev]');
    const nextBtn = root.querySelector('[data-story-next]');
    const counter = root.querySelector('[data-story-counter]');
    if (!tabs.length) return;

    let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

    function setScene(nextIdx, focusTab) {
      const count = tabs.length;
      const idx = ((nextIdx % count) + count) % count;
      current = idx;

      tabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.tabIndex = active ? 0 : -1;
      });
      visuals.forEach((v, i) => {
        const active = i === idx;
        v.classList.toggle('is-active', active);
        v.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      panels.forEach((p, i) => {
        const active = i === idx;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      if (cards.length) {
        cards.forEach((c, i) => {
          const active = i === idx;
          c.classList.toggle('is-active', active);
          c.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
      if (counter) {
        counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      }
      if (focusTab && tabs[idx]) tabs[idx].focus({ preventScroll: true });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => setScene(i, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); setScene(current + 1, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); setScene(current - 1, true); }
        else if (e.key === 'Home') { e.preventDefault(); setScene(0, true); }
        else if (e.key === 'End') { e.preventDefault(); setScene(tabs.length - 1, true); }
      });
    });

    if (cards.length) cards.forEach((card, i) => card.addEventListener('click', () => setScene(i, false)));
    if (prevBtn) prevBtn.addEventListener('click', () => setScene(current - 1, false));
    if (nextBtn) nextBtn.addEventListener('click', () => setScene(current + 1, false));

    setScene(current, false);
  });
}

function initRelays() {
  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  document.querySelectorAll('[data-srv-relay]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-relay-tab]')];
    const panels = [...root.querySelectorAll('[data-relay-panel]')];
    const nextBtns = [...root.querySelectorAll('[data-relay-next]')];
    if (!tabs.length) return;

    let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

    function setStage(nextIdx, focusTab) {
      const count = tabs.length;
      const idx = ((nextIdx % count) + count) % count;
      current = idx;

      const pct = count > 1 ? (idx / (count - 1)) * 100 : 0;
      root.style.setProperty('--relay-progress', `${pct.toFixed(2)}%`);

      tabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle('is-active', active);
        t.classList.toggle('is-past', i < idx);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach((p, i) => {
        const active = i === idx;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      if (focusTab && tabs[idx]) tabs[idx].focus({ preventScroll: true });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => setStage(i, false));
      if (canHover) {
        tab.addEventListener('mouseenter', () => setStage(i, false));
      }
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); setStage(current + 1, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); setStage(current - 1, true); }
        else if (e.key === 'Home') { e.preventDefault(); setStage(0, true); }
        else if (e.key === 'End') { e.preventDefault(); setStage(tabs.length - 1, true); }
      });
    });

    nextBtns.forEach((btn) => btn.addEventListener('click', () => setStage(current + 1, false)));

    setStage(current, false);
  });
}

function initProofReels(reduce) {
  document.querySelectorAll('[data-srv-proof-reel]').forEach((root) => {
    const track = root.querySelector('[data-srv-proof-track]');
    const dotsWrap = root.querySelector('[data-srv-proof-dots]');
    if (!track || !dotsWrap) return;

    const cards = [...track.children];
    const dots = [...dotsWrap.querySelectorAll('.srv-proof-dot')];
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
      { passive: true },
    );

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        const card = cards[idx];
        if (!card) return;
        const leftTarget = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
        track.scrollTo({
          left: Math.max(0, leftTarget),
          behavior: reduce.matches ? 'auto' : 'smooth',
        });
        dots.forEach((d, i) => {
          const active = i === idx;
          d.classList.toggle('is-active', active);
          d.setAttribute('aria-selected', String(active));
        });
      });
    });
  });
}

function initRevealPanels() {
  const reveals = [...document.querySelectorAll('main details.srv-reveal')];
  if (!reveals.length || document.getElementById('srvPanel')) return;

  const panel = document.createElement('aside');
  panel.className = 'srv-panel';
  panel.id = 'srvPanel';
  panel.setAttribute('role', 'complementary');
  panel.setAttribute('aria-label', 'Detail panel');
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML =
    '<div class="srv-panel__head">' +
      '<span class="srv-panel__title" id="srvPanelTitle"></span>' +
      '<button type="button" class="srv-panel__close" id="srvPanelClose" aria-label="Close detail panel">&#x2715;</button>' +
    '</div>' +
    '<div class="srv-panel__slot" id="srvPanelSlot"></div>';
  document.body.appendChild(panel);

  const panelSlot = panel.querySelector('#srvPanelSlot');
  const panelTitle = panel.querySelector('#srvPanelTitle');
  const panelClose = panel.querySelector('#srvPanelClose');
  const mqDesktop = window.matchMedia('(min-width: 1024px)');

  let panelHome = null;
  let activeDetails = null;
  let activeSummary = null;

  function syncLabels() {
    const lang = (document.documentElement.dataset.lang || document.documentElement.lang || '').toUpperCase();
    const isEs = lang.startsWith('ES');
    panel.setAttribute('aria-label', isEs ? 'Panel de detalle' : 'Detail panel');
    panelClose.setAttribute('aria-label', isEs ? 'Cerrar panel de detalle' : 'Close detail panel');
    if (activeSummary) panelTitle.textContent = activeSummary.textContent.trim();
  }

  function closePanel(restoreFocus = false) {
    if (panelHome && panelSlot.firstElementChild) {
      const movedBody = panelSlot.firstElementChild;
      panelHome.replaceWith(movedBody);
      panelHome = null;
    }
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    if (activeDetails) activeDetails.classList.remove('is-panel-open');
    if (activeSummary) {
      activeSummary.setAttribute('aria-expanded', 'false');
      if (restoreFocus && typeof activeSummary.focus === 'function') {
        activeSummary.focus({ preventScroll: true });
      }
    }
    activeDetails = null;
    activeSummary = null;
  }

  reveals.forEach((details) => {
    const summary = details.querySelector('summary.srv-reveal__btn');
    const body = details.querySelector('.srv-reveal__body');
    if (!summary || !body) return;

    summary.setAttribute('aria-expanded', String(details.open));

    details.addEventListener('toggle', () => {
      if (!mqDesktop.matches) {
        summary.setAttribute('aria-expanded', String(details.open));
      }
    });

    summary.addEventListener('click', (e) => {
      if (!mqDesktop.matches) return;
      e.preventDefault();
      if (activeDetails === details) {
        closePanel(true);
        return;
      }
      closePanel(false);
      details.open = false;
      panelHome = document.createComment('srv-panel-home');
      body.replaceWith(panelHome);
      panelSlot.replaceChildren(body);
      panelTitle.textContent = summary.textContent.trim();
      details.classList.add('is-panel-open');
      summary.setAttribute('aria-expanded', 'true');
      activeDetails = details;
      activeSummary = summary;
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      panelClose.focus({ preventScroll: true });
    });
  });

  panelClose.addEventListener('click', () => closePanel(true));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(true);
  });
  document.addEventListener('click', (e) => {
    if (!panel.classList.contains('is-open')) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (panel.contains(t)) return;
    if (t.closest('a, button, summary, input, select, textarea, label, [role="tab"], [role="button"], [tabindex]:not([tabindex="-1"])')) return;
    if (window.getSelection && window.getSelection().toString()) return;
    closePanel(false);
  });
  mqDesktop.addEventListener('change', () => {
    closePanel(false);
    reveals.forEach((d) => {
      d.open = false;
      d.classList.remove('is-panel-open');
      d.querySelector('summary.srv-reveal__btn')?.setAttribute('aria-expanded', 'false');
    });
  });

  syncLabels();
  document.addEventListener('i18n:changed', syncLabels);
}
