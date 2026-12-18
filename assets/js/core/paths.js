/* core/paths.js — single source of truth for serving depth.

   Every page declares its directory depth below the site root on the
   <html> element as data-nav-depth. This module maps that depth to the
   relative prefix that reaches the site root from the current document,
   and exports it. Chrome that must resolve a root-anchored resource
   (the i18n dictionaries) or a cross-document route (nav links) composes
   its path onto this prefix rather than guessing.

   Depth is read from the authored attribute, never derived from
   location.pathname — the latter breaks the moment the site is served
   under a different base path (it is /designops/ on GitHub Pages today).

   depth "0" → ''        (site root, e.g. /index.html)
   depth "1" → '../'     (e.g. /history/index.html, /en/index.html)
   depth "2" → '../../'  (e.g. /work/<slug>/index.html, /en/history/index.html)
   depth "3" → '../../../' (e.g. /en/work/<slug>/index.html, /en/services/<track>/index.html)

   An absent or unrecognised attribute falls back to '' (root) and warns,
   so a misdeclared page degrades to the root assumption rather than a
   silent wrong guess. */
const DEPTH_PREFIX = { '0': '', '1': '../', '2': '../../', '3': '../../../' };

const docEl = document.documentElement;
const depth = docEl.getAttribute('data-nav-depth');
const isEsLocale =
  docEl.getAttribute('data-lang') === 'ES' ||
  docEl.getAttribute('lang') === 'es';
const isEnSubtree = !isEsLocale && Number(depth) >= 1;

let rootPrefix;
let localePrefix;
if (depth !== null && Object.prototype.hasOwnProperty.call(DEPTH_PREFIX, depth)) {
  rootPrefix = DEPTH_PREFIX[depth];
  localePrefix = isEnSubtree ? DEPTH_PREFIX[String(Math.max(0, Number(depth) - 1))] : rootPrefix;
} else {
  rootPrefix = '';
  localePrefix = '';
  console.warn('paths.js: missing or unrecognised data-nav-depth="' + depth + '"; defaulting to site root.');
}

export { rootPrefix, localePrefix, isEsLocale };
