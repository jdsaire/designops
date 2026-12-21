/* core/brief-hero.js — Editorial Brief hero interactive controls (v1.12.0):
   Google-Blog-style Share popover ([data-brief-share]): X, LinkedIn, Email, Copy link
   with zero cookies, zero external SDKs, keyboard Escape, viewport-aware flip, and
   outside-click close. Early-returns cleanly on non-brief pages importing brief-index.js. */

function getCanonicalUrl() {
  const link = document.querySelector('link[rel="canonical"]');
  if (link && link.href) return link.href;
  try {
    const u = new URL(window.location.href);
    u.hash = '';
    return u.toString();
  } catch {
    return window.location.href.split('#')[0];
  }
}

function getShareTitle() {
  const h1 = document.getElementById('heroTitle');
  const txt = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '';
  return txt || document.title || 'JD·SAIRE AI Lab';
}

function buildShareUrls(url, title) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return {
    x: `https://x.com/intent/tweet?url=${u}&text=${t}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    mail: `mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n${url}`)}`,
  };
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fallback below */
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function wireShareWidgets() {
  const widgets = document.querySelectorAll('[data-brief-share]');
  if (!widgets.length) return;
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  widgets.forEach(root => {
    const trigger = root.querySelector('.brief-share__btn');
    const pop = root.querySelector('.brief-share__pop');
    const status = root.querySelector('.brief-share__status');
    const copyBtn = root.querySelector('[data-share-copy]');
    const copyLbl = copyBtn ? copyBtn.querySelector('.brief-share__copy-lbl') : null;
    const copiedLbl = copyBtn ? copyBtn.querySelector('.brief-share__copied-lbl') : null;
    if (!trigger || !pop) return;

    let copyTimer = null;

    const refreshLinks = () => {
      const url = getCanonicalUrl();
      const title = getShareTitle();
      const urls = buildShareUrls(url, title);
      root.querySelectorAll('a[data-share-net]').forEach(a => {
        const net = a.getAttribute('data-share-net');
        if (urls[net]) a.setAttribute('href', urls[net]);
      });
    };

    const setOpen = (open, restoreFocus = false) => {
      if (open) {
        refreshLinks();
        const rect = trigger.getBoundingClientRect();
        pop.classList.toggle('is-above', window.innerHeight - rect.bottom < 220 && rect.top > 220);
      }
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      pop.hidden = !open;
      if (!open && restoreFocus) trigger.focus();
    };

    trigger.addEventListener('click', e => {
      e.stopPropagation();
      const next = pop.hidden;
      setOpen(next);
      if (next && !fineHover.matches) {
        const first = pop.querySelector('a, button');
        if (first) first.focus({ preventScroll: true });
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const url = getCanonicalUrl();
        const ok = await copyText(url);
        if (!ok || !copyLbl || !copiedLbl) return;
        copyLbl.hidden = true;
        copiedLbl.hidden = false;
        copyBtn.classList.add('is-copied');
        if (status) status.textContent = copiedLbl.textContent;
        clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyLbl.hidden = false;
          copiedLbl.hidden = true;
          copyBtn.classList.remove('is-copied');
          if (status) status.textContent = '';
        }, 2200);
      });
    }

    document.addEventListener('pointerdown', e => {
      if (!pop.hidden && !root.contains(e.target)) setOpen(false);
    });

    root.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !pop.hidden) {
        e.preventDefault();
        setOpen(false, true);
      }
    });

    document.addEventListener('i18n:changed', () => {
      refreshLinks();
    });

    refreshLinks();
  });
}

export function init() {
  wireShareWidgets();
}
