/* core/i18n.js — i18n engine.
   Dictionaries are loaded asynchronously on first use of each language;
   subsequent calls hit the cache. Each language merges two files: the
   shared chrome in assets/i18n/{lang}.json and the page's own dictionary,
   named by the page entry through setPage() before init(). When a key
   exists in both, the page's value wins.
   swapLang(lang)'s public signature is unchanged — callers
   fire-and-forget. The HTML's default English markup is the
   render fallback during the brief async fetch window. */
import { rootPrefix } from './paths.js';

const i18nDicts   = { EN: null, ES: null };
const i18nLoading = { EN: null, ES: null };
let   i18nCurrent = 'EN';
let   i18nPage    = null;   /* page dictionary base(s), root-relative, no .{lang}.json suffix: one string, or an array merged in order */

function setPage(base) { i18nPage = base; }

function fetchJSON(url) {
  return fetch(url).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)));
}

function loadDict(lang) {
  if (i18nDicts[lang])   return Promise.resolve(i18nDicts[lang]);
  if (i18nLoading[lang]) return i18nLoading[lang];
  const sfx = lang === 'ES' ? 'es' : 'en';
  const chrome = fetchJSON(rootPrefix + 'assets/i18n/' + sfx + '.json');
  const bases  = i18nPage ? [].concat(i18nPage) : [];
  const page   = Promise.all(bases.map(b => fetchJSON(rootPrefix + b + '.' + sfx + '.json'))).then(ps => Object.assign({}, ...ps));
  i18nLoading[lang] = Promise.all([chrome, page])
    .then(([c, p]) => { const dict = Object.assign({}, c, p); i18nDicts[lang] = dict; return dict; })
    .catch(err => { console.warn('i18n fetch failed for ' + lang + ':', err); return null; });
  return i18nLoading[lang];
}

function swapLang(lang) {
  i18nCurrent = lang;
  try { localStorage.setItem('jds-lang', lang); } catch (e) {}
  loadDict(lang).then(dict => {
    if (!dict || i18nCurrent !== lang) return;
    document.documentElement.setAttribute('lang', lang === 'ES' ? 'es' : 'en');
    document.documentElement.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    /* markup inside a value (<strong>, <b>), from the dictionaries only — the rule the early script and the briefs'
       engine already apply (PR #43: About's insights) */
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.dataset.i18nHtml;
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    /* aria-label swap for CTA anchor */
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.dataset.i18nAria;
      if (dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
    });

    /* title swap (the theme switch's tooltips, PR #46) */
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.dataset.i18nTitle;
      if (dict[key] !== undefined) el.setAttribute('title', dict[key]);
    });

    /* placeholder swap for form inputs/textarea */
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key] !== undefined) el.placeholder = dict[key];
    });

    /* alt swap for images */
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.dataset.i18nAlt;
      if (dict[key] !== undefined) el.setAttribute('alt', dict[key]);
    });

    /* content attribute swap for head meta tags */
    document.querySelectorAll('[data-i18n-content]').forEach(el => {
      const key = el.dataset.i18nContent;
      if (dict[key] !== undefined) el.setAttribute('content', dict[key]);
    });

    /* Cache the merged dictionary for this page: on the next visit the inline i18n early script applies it before
       the first layout, so the browser restores a reload's scroll position into the reader's language (Safari
       restored it into the English markup, then the swap moved the page under the reader: 25–264 px). */
    if (lang !== 'EN') { try { localStorage.setItem('jds-i18n:' + location.pathname + ':' + lang, JSON.stringify(dict)); } catch (e) {} }

    document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang, dict } }));
  });
}

function init() {
  let initialLang = 'ES';
  try { initialLang = localStorage.getItem('jds-lang') || 'ES'; } catch (e) {}
  swapLang(initialLang);
  const langLabel = document.getElementById('langLabel');
  const langPanel = document.getElementById('langPanel');
  if (langLabel) langLabel.textContent = initialLang;
  langPanel.querySelectorAll('.nav__lang-option').forEach(b => {
    b.classList.toggle('nav__lang-option--active', b.dataset.lang === initialLang);
    b.setAttribute('aria-selected', String(b.dataset.lang === initialLang));
  });
}

export { loadDict, swapLang, init, setPage };
