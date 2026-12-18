/* pages/about/evolution.js — History milestones engine (v1.9.0 Evolved Direction B + locked <768px mobile parity).
   - Strict reverse-chronological sorting (newest to oldest) inside each [data-tl] container.
   - <768px: preserves locked vertical S10-B spine, single-open accordion disclosure, and native <select> filter.
   - >=768px: keeps Work/Build Split Feature Cards expanded, clusters consecutive Credential/Formation items
     into architectural .jr-cluster hairline grids (or solo horizontal ribbons), and syncs 0px filter chips. */
function init() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deskMQ = window.matchMedia('(min-width: 768px)');
  let dict = null;
  const t = (key, fallback) => (dict && dict[key] !== undefined ? dict[key] : fallback);
  const byRecency = (a, b) =>
    (Number(b.dataset.sort) - Number(a.dataset.sort)) || (Number(a.dataset.ord) - Number(b.dataset.ord));

  const instances = [...document.querySelectorAll('[data-tl]')].map(root => {
    const seq = root.querySelector('.timeline'), fill = root.querySelector('.jr-fill');
    const items = [...seq.querySelectorAll('.timeline__item:not([data-skip])')];
    const skipItems = [...seq.querySelectorAll('[data-skip]')];
    const select = root.querySelector('.tl__filter');
    const chipsBox = root.querySelector('.jr-chips');
    const countEl = root.querySelector('.tl__count');
    const emptyEl = root.querySelector('.tl__empty');
    let openItem = null, current = null, filter = 'all';
    const visible = () => items.filter(n => !n.hidden);

    function setOpen(item, open) {
      const toggle = item.querySelector('.timeline__toggle'), panel = item.querySelector('.timeline__panel');
      item.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.hidden = false;
        panel.style.maxHeight = (reduce || deskMQ.matches) ? 'none' : panel.scrollHeight + 'px';
      } else if (reduce || deskMQ.matches) {
        panel.style.maxHeight = '';
        panel.hidden = true;
      } else {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        requestAnimationFrame(() => { panel.style.maxHeight = '0px'; });
      }
    }

    function closeOpen() {
      if (openItem) {
        setOpen(openItem, false);
        openItem = null;
      }
    }

    // Build 0px desktop filter chips from <select> options so EN/ES labels stay 100% synced
    const chips = [];
    if (select && chipsBox) {
      [...select.options].forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jr-chip' + (opt.value === filter ? ' is-active' : '');
        btn.dataset.value = opt.value;
        btn.setAttribute('aria-pressed', opt.value === filter ? 'true' : 'false');
        btn.textContent = opt.textContent;
        btn.addEventListener('click', () => {
          filter = opt.value;
          select.value = opt.value;
          apply(true);
        });
        chipsBox.appendChild(btn);
        chips.push({ btn, opt });
      });
    }

    items.forEach(item => {
      const toggle = item.querySelector('.timeline__toggle'), panel = item.querySelector('.timeline__panel');
      panel.hidden = true;
      panel.style.maxHeight = '0px';
      if (!reduce) {
        panel.addEventListener('transitionend', e => {
          if (e.propertyName !== 'max-height' || deskMQ.matches) return;
          if (!item.classList.contains('is-open')) panel.hidden = true;
          else panel.style.maxHeight = 'none';
          rail();
          paint(current, true);
        });
      }
      toggle.addEventListener('click', () => {
        if (deskMQ.matches) return;
        const willOpen = !item.classList.contains('is-open');
        if (openItem && openItem !== item) setOpen(openItem, false);
        setOpen(item, willOpen);
        openItem = willOpen ? item : null;
        paint(item, true);
        if (reduce) rail();
      });
    });

    function rail() {
      if (deskMQ.matches) {
        seq.style.setProperty('--rail', '0px');
        return;
      }
      const v = visible();
      seq.style.setProperty('--rail', v.length > 1 ? (v[v.length - 1].offsetTop - v[0].offsetTop) + 'px' : '0px');
    }

    function paint(el, force) {
      if (el === current && !force) return;
      current = el;
      const v = visible(), i = el ? v.indexOf(el) : -1;
      v.forEach((n, j) => {
        n.classList.toggle('is-current', j === i);
        n.classList.toggle('is-past', i > -1 && j < i);
      });
      if (fill) {
        fill.style.height = (!deskMQ.matches && v.length && i > -1 ? el.offsetTop - v[0].offsetTop : 0) + 'px';
      }
    }

    function advance() {
      if (deskMQ.matches) { paint(null); return; }
      const v = visible();
      if (!v.length) return;
      const a = document.activeElement, focused = a && a.closest ? a.closest('.timeline__item') : null;
      if (focused && seq.contains(focused) && !focused.hidden) {
        const r = focused.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) { paint(focused); return; }
      }
      const line = innerHeight * 0.38, box = seq.getBoundingClientRect();
      if (box.top > line) { paint(null); return; }
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd || box.bottom < line) { paint(v[v.length - 1]); return; }
      let best = v[0], d0 = Infinity;
      v.forEach(n => {
        const d = Math.abs(n.getBoundingClientRect().top - line);
        if (d < d0) { d0 = d; best = n; }
      });
      paint(best);
    }

    function renderControls() {
      const v = visible();
      if (countEl) {
        countEl.textContent = t('about_jr_count', '{n} of {total}')
          .replace('{n}', v.length)
          .replace('{total}', items.length);
      }
      if (emptyEl) emptyEl.hidden = v.length > 0;
      chips.forEach(({ btn, opt }) => {
        btn.textContent = opt.textContent;
        const on = opt.value === filter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }

    function layoutItems() {
      seq.querySelectorAll('.jr-cluster-host').forEach(h => h.remove());
      const orderedVis = visible().sort(byRecency);

      if (deskMQ.matches) {
        let cluster = null;
        let group = [];
        const flushCluster = () => {
          if (!cluster || !group.length) { cluster = null; group = []; return; }
          cluster.dataset.cols = String(group.length);
          cluster.classList.toggle('jr-cluster--solo', group.length === 1);
          cluster = null;
          group = [];
        };

        orderedVis.forEach(item => {
          setOpen(item, true);
          const cls = item.dataset.class;
          if (cls === 'credential' || cls === 'formation') {
            if (!cluster) {
              const host = document.createElement('li');
              host.className = 'jr-cluster-host';
              cluster = document.createElement('ul');
              cluster.className = 'jr-cluster';
              host.appendChild(cluster);
              seq.appendChild(host);
            }
            cluster.appendChild(item);
            group.push(item);
          } else {
            flushCluster();
            seq.appendChild(item);
          }
        });
        flushCluster();
      } else {
        orderedVis.forEach(item => {
          setOpen(item, item === openItem);
          seq.appendChild(item);
        });
      }

      items.filter(n => n.hidden).forEach(n => seq.appendChild(n));
      skipItems.forEach(n => seq.appendChild(n));
    }

    function apply(resetScroll) {
      if (!deskMQ.matches) closeOpen();
      items.forEach(n => { n.hidden = filter !== 'all' && n.dataset.class !== filter; });
      layoutItems();
      renderControls();
      rail();
      current = undefined;
      advance();
      if (resetScroll) {
        const top = root.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
        window.scrollTo({ top, behavior: 'instant' });
      }
    }

    if (select) {
      select.addEventListener('change', () => {
        filter = select.value;
        apply(true);
      });
    }
    root.addEventListener('focusin', e => {
      const it = e.target.closest('.timeline__item');
      if (it && !it.hidden) paint(it);
    });
    root.addEventListener('tl:set-filter', e => {
      const next = e.detail && e.detail.filter ? e.detail.filter : 'all';
      if (filter !== next) {
        filter = next;
        if (select) select.value = next;
        apply(false);
      }
    });

    apply(false);
    return { advance, rail, renderControls, layoutItems, apply };
  });
  if (!instances.length) return;

  const onBreakpoint = () => instances.forEach(i => {
    i.layoutItems();
    i.rail();
    i.advance();
  });
  if (deskMQ.addEventListener) deskMQ.addEventListener('change', onBreakpoint);
  else deskMQ.addListener(onBreakpoint);

  let ticking = 0;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = requestAnimationFrame(() => {
      ticking = 0;
      instances.forEach(i => i.advance());
    });
  }, { passive: true });
  window.addEventListener('resize', () => instances.forEach(i => { i.rail(); i.advance(); }), { passive: true });
  window.addEventListener('load', () => instances.forEach(i => { i.rail(); i.advance(); }));
  document.addEventListener('i18n:changed', e => {
    dict = e.detail && e.detail.dict;
    instances.forEach(i => {
      i.renderControls();
      i.rail();
      i.advance();
    });
  });
}

export { init };

