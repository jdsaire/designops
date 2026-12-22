#!/usr/bin/env node
/**
 * tools/regress.mjs — Headless Chromium parallel 48-cell matrix and surface verifier.
 * Zero root dependencies: resolves playwright-core / playwright from NODE_PATH
 * or /tmp/{pw-ci,pw-local}/node_modules. Standard Node 22 built-ins otherwise.
 *
 * Usage:
 *   node tools/regress.mjs [--out /tmp/regress-out] [--screenshots none|failures|modals|all]
 *                          [--fast] [--routes /,/resume/] [--concurrency 4]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [];
  if (process.env.NODE_PATH) {
    for (const dir of process.env.NODE_PATH.split(path.delimiter).filter(Boolean)) {
      candidates.push(path.join(dir, 'playwright-core'), path.join(dir, 'playwright'));
    }
  }
  candidates.push(
    '/tmp/pw-ci/node_modules/playwright-core',
    '/tmp/pw-local/node_modules/playwright-core',
    'playwright-core',
    'playwright',
  );
  for (const id of candidates) {
    try {
      const mod = require(id);
      if (mod && mod.chromium) return mod;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Could not locate playwright-core or playwright. Install into /tmp/pw-local and set NODE_PATH.');
}

const PAGES = [
  '/',
  '/history/',
  '/resume/',
  '/contact/',
  '/feedback/',
  '/design-system/',
  '/work/accreditapass/',
  '/work/trust-verify-brief/',
  '/work/airport/',
  '/work/portfolio-evolution/',
  '/services/forward-deployed-engineer/',
  '/services/ai-educator/',
];

const EXPECTED_OG_CARDS = {
  '/': 'og-01-main.png',
  '/history/': 'og-02-history.png',
  '/resume/': 'og-03-resume.png',
  '/contact/': 'og-08-contact.png',
  '/feedback/': 'og-09-feedback.png',
  '/design-system/': 'og-10-design-system.png',
  '/work/accreditapass/': 'og-04-accreditapass.png',
  '/work/trust-verify-brief/': 'og-05-trust-verify.png',
  '/work/airport/': 'og-06-airport.png',
  '/work/portfolio-evolution/': 'og-07-portfolio-evolution.png',
  '/services/forward-deployed-engineer/': 'og-11-service-fde.png',
  '/services/ai-educator/': 'og-12-service-educator.png',
};

const MATRIX_MODES = [
  { name: 'desktop-es-dark', width: 1440, height: 900, lang: 'ES', theme: 'dark' },
  { name: 'desktop-en-light', width: 1440, height: 900, lang: 'EN', theme: 'light' },
  { name: 'mobile-es-dark', width: 390, height: 844, lang: 'ES', theme: 'dark' },
  { name: 'mobile-en-light', width: 390, height: 844, lang: 'EN', theme: 'light' },
];

const FAST_MODE_NAMES = new Set(['desktop-es-dark', 'mobile-en-light']);

function normalizeRoute(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

function parseArgs(argv) {
  let outDir = '/tmp/regress-out';
  let screenshots = 'modals';
  let fast = false;
  let routesFilter = null;
  let concurrency = 4;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    } else if (arg === '--screenshots' && argv[i + 1]) {
      screenshots = argv[++i];
    } else if (arg === '--fast') {
      fast = true;
    } else if (arg === '--routes' && argv[i + 1]) {
      routesFilter = argv[++i].split(',').map(normalizeRoute).filter(Boolean);
    } else if (arg === '--concurrency' && argv[i + 1]) {
      const n = parseInt(argv[++i], 10);
      if (!Number.isNaN(n) && n >= 1) concurrency = n;
    }
  }

  if (!['none', 'failures', 'modals', 'all'].includes(screenshots)) {
    throw new Error(`Invalid --screenshots value "${screenshots}". Expected none|failures|modals|all.`);
  }

  let activeRoutes = PAGES;
  if (routesFilter && routesFilter.length) {
    const invalid = routesFilter.filter((r) => !PAGES.includes(r));
    if (invalid.length) {
      throw new Error(`Unknown route(s) in --routes: ${invalid.join(', ')}. Valid: ${PAGES.join(', ')}`);
    }
    activeRoutes = PAGES.filter((r) => routesFilter.includes(r));
  }

  const activeModes = fast
    ? MATRIX_MODES.filter((m) => FAST_MODE_NAMES.has(m.name))
    : MATRIX_MODES;

  return { outDir, screenshots, fast, activeRoutes, activeModes, concurrency };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let rel = reqPath.replace(/^\/+/, '');
      if (!rel || reqPath.endsWith('/')) rel = path.join(rel, 'index.html');
      const full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      let target = full;
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
        target = path.join(target, 'index.html');
      }
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.writeHead(404).end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      const contentType = MIME[ext] || 'application/octet-stream';
      const stat = fs.statSync(target);
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        const start = m ? Math.min(parseInt(m[1], 10), Math.max(0, stat.size - 1)) : 0;
        const end = m && m[2] ? Math.min(parseInt(m[2], 10), stat.size - 1) : stat.size - 1;
        res.writeHead(206, {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
        });
        fs.createReadStream(target, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
        'Content-Length': stat.size,
      });
      fs.createReadStream(target).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function loadDicts() {
  const chrome = {
    EN: readJson('assets/i18n/en.json'),
    ES: readJson('assets/i18n/es.json'),
  };
  const main = {
    EN: readJson('i18n/main.en.json'),
    ES: readJson('i18n/main.es.json'),
  };
  const serviceMeta = [
    {
      route: '/services/forward-deployed-engineer/',
      tag: 'FDE',
      prefix: 'fde',
      navPage: 'services/forward-deployed-engineer/',
      canonical: 'https://jdsaire.com/services/forward-deployed-engineer/',
      serviceSlug: 'fde',
      ogFile: 'og-11-service-fde.png',
      dictBase: 'services/forward-deployed-engineer/i18n/fde',
      shotPrefix: 'fde',
    },
    {
      route: '/services/ai-educator/',
      tag: 'EDU',
      prefix: 'edu',
      navPage: 'services/ai-educator/',
      canonical: 'https://jdsaire.com/services/ai-educator/',
      serviceSlug: 'educator',
      ogFile: 'og-12-service-educator.png',
      dictBase: 'services/ai-educator/i18n/educator',
      shotPrefix: 'edu',
    },
  ];
  const serviceTracks = {};
  for (const svc of serviceMeta) {
    const en = readJson(`${svc.dictBase}.en.json`);
    const es = readJson(`${svc.dictBase}.es.json`);
    serviceTracks[svc.route] = {
      ...svc,
      head: {
        EN: { title: en.page_title, desc: en.page_description, ogDesc: en.og_description },
        ES: { title: es.page_title, desc: es.page_description, ogDesc: es.og_description },
      },
    };
  }
  const pageHeadBases = {
    '/': 'i18n/main',
    '/history/': 'history/i18n/history',
    '/resume/': 'resume/i18n/resume',
    '/contact/': 'contact/i18n/contact',
    '/feedback/': 'feedback/i18n/feedback',
    '/design-system/': 'design-system/i18n/design-system',
    '/work/accreditapass/': 'work/accreditapass/i18n/accreditapass',
    '/work/trust-verify-brief/': 'work/trust-verify-brief/i18n/yape-trust-verify',
    '/work/airport/': 'work/airport/i18n/airport',
    '/work/portfolio-evolution/': 'work/portfolio-evolution/i18n/designops',
    '/services/forward-deployed-engineer/': 'services/forward-deployed-engineer/i18n/fde',
    '/services/ai-educator/': 'services/ai-educator/i18n/educator',
  };
  const pageHeads = {};
  for (const [route, dictBase] of Object.entries(pageHeadBases)) {
    const en = dictBase === 'i18n/main' ? main.EN : readJson(`${dictBase}.en.json`);
    const es = dictBase === 'i18n/main' ? main.ES : readJson(`${dictBase}.es.json`);
    pageHeads[route] = {
      EN: {
        title: en.page_title,
        desc: en.page_description,
        ogDesc: en.og_description,
        heroTitle: (en.hero_title || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
        heroDeck: en.hero_deck || en.hero_lede || '',
      },
      ES: {
        title: es.page_title,
        desc: es.page_description,
        ogDesc: es.og_description,
        heroTitle: (es.hero_title || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
        heroDeck: es.hero_deck || es.hero_lede || '',
      },
    };
  }
  return { chrome, main, serviceTracks, pageHeads };
}

function loadCanonicalBaseline() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sliceBetween = (startMarker, endMarker) => {
    const s = html.indexOf(startMarker);
    if (s < 0) return '';
    const e = html.indexOf(endMarker, s);
    return e < 0 ? html.slice(s) : html.slice(s, e);
  };
  const countMatches = (chunk, re) => (chunk.match(re) || []).length;

  const footerVer = /<span class="footer__version">([^<]+)<\/span>/.exec(html)?.[1]?.trim() || '';
  const workMenuChunk = sliceBetween('id="workMenu"', 'id="servicesTrigger"');
  const servicesMenuChunk = sliceBetween('id="servicesMenu"', 'id="aboutTrigger"');
  const aboutMenuChunk = sliceBetween('id="aboutMenu"', '<!-- RIGHT utility -->');
  const overlayChunk = sliceBetween('id="navOverlay"', 'class="nav__drawer-foot"');
  const footerMapChunk = sliceBetween('class="footer__map"', '</nav>');
  const footerCols = footerMapChunk.split('class="footer__col"').slice(1);

  return {
    footerVer,
    workPrism: countMatches(workMenuChunk, /class="[^"]*nav__card-icon[^"]*prism-ico/g),
    servicesPrism: countMatches(servicesMenuChunk, /class="[^"]*nav__card-icon[^"]*prism-ico/g),
    aboutPrism: countMatches(aboutMenuChunk, /class="[^"]*nav__card-icon[^"]*prism-ico/g),
    overlayPrism: countMatches(overlayChunk, /class="[^"]*nav__ov-icon[^"]*prism-ico/g),
    footerColCounts: footerCols.map((c) => countMatches(c, /class="footer__map-link"/g)),
  };
}

function parseSemver(verStr) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec((verStr || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function cmpSemver(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

function checkAssetCacheBust(assetUrls, minSemver, minVerLabel) {
  const bad = [];
  for (const raw of assetUrls) {
    const m = /\?v=(\d+\.\d+\.\d+)$/.exec(raw);
    if (!m) {
      bad.push(`${raw} (missing ?v=X.Y.Z)`);
      continue;
    }
    const parsed = parseSemver(m[1]);
    if (!parsed || (minSemver && cmpSemver(parsed, minSemver) < 0)) {
      bad.push(`${raw} (< ${minVerLabel})`);
    }
  }
  return bad;
}

const RETIRED_RE = /(?:switch\.css|\/logos\/jdigital|jdigital-logo-mini2\.svg|jd-monogram-(?:dark|light)\.svg)/i;

async function runPool(items, concurrency, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next;
      next += 1;
      out[idx] = await fn(items[idx], idx);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return out;
}

async function gotoReady(page, url, mode, cellErrors) {
  await page.goto(url, { waitUntil: 'load' });
  if (mode) {
    const expLang = mode.lang === 'ES' ? 'es' : 'en';
    await page.waitForFunction(
      ({ l, dl }) =>
        window.__i18nReady === true &&
        document.documentElement.getAttribute('lang') === l &&
        document.documentElement.getAttribute('data-lang') === dl,
      { l: expLang, dl: mode.lang },
      { timeout: 5000 },
    ).catch(() => {
      if (cellErrors) cellErrors.push(`lang/i18n readiness timeout (expected ${expLang}/${mode.lang})`);
    });
  }
  await page.evaluate(
    () => document.fonts.ready.then(() => new Promise((resolve) => requestAnimationFrame(() => resolve()))),
  );
}

function attachPageListeners(page, cellErrors, getIsClosing) {
  page.on('console', (msg) => {
    const type = msg.type();
    if (type === 'error' || type === 'warning') {
      cellErrors.push(`console.${type}: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    cellErrors.push(`pageerror: ${err.message}`);
  });
  page.on('request', (req) => {
    if (RETIRED_RE.test(req.url())) {
      cellErrors.push(`retired asset requested: ${req.url()}`);
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      cellErrors.push(`HTTP ${res.status()}: ${res.url()}`);
    }
  });
  page.on('requestfailed', (req) => {
    if (getIsClosing()) return;
    const u = req.url();
    const err = req.failure()?.errorText || 'unknown';
    if (u.startsWith('chrome-extension://')) return;
    if (u.includes('cloudflareinsights.com')) return;
    if (err === 'net::ERR_ABORTED' && /\.(?:mp4|mp3|pdf)(?:$|\?)/i.test(u)) return;
    cellErrors.push(`requestfailed: ${u} (${err})`);
  });
}

async function main() {
  const startedAt = Date.now();
  const { outDir, screenshots, fast, activeRoutes, activeModes, concurrency } = parseArgs(process.argv.slice(2));
  const { chrome: CHROME_DICT, main: MAIN_DICT, serviceTracks: SERVICE_TRACKS, pageHeads: PAGE_HEADS } = loadDicts();
  const canonical = loadCanonicalBaseline();

  fs.mkdirSync(outDir, { recursive: true });

  const { chromium } = loadPlaywright();
  const { server, baseUrl } = await startServer();

  const launchOpts = {};
  if (process.env.PW_CHROMIUM !== '1' && fs.existsSync('/usr/bin/google-chrome')) {
    launchOpts.executablePath = '/usr/bin/google-chrome';
  }
  const browser = await chromium.launch(launchOpts);

  const failures = [];
  const results = [];

  try {
    const canonicalSemver = parseSemver(canonical.footerVer);
    if (!canonicalSemver) {
      failures.push(`canonical index.html .footer__version invalid: "${canonical.footerVer}"`);
    }
    if (canonical.workPrism < 4 || canonical.servicesPrism < 2 || canonical.aboutPrism < 3 || canonical.overlayPrism < 12) {
      failures.push(`canonical index.html prism counts below floor: ${JSON.stringify(canonical)}`);
    }
    if (canonical.footerColCounts.length !== 4 || canonical.footerColCounts.some((n) => n < 2)) {
      failures.push(`canonical index.html footer column structure invalid: ${JSON.stringify(canonical.footerColCounts)}`);
    }

    // Create mode contexts upfront so the unified pool balances work across all CPU workers
    const modeContexts = new Map();
    await Promise.all(
      activeModes.map(async (mode) => {
        const ctx = await browser.newContext({ viewport: { width: mode.width, height: mode.height } });
        await ctx.addInitScript(({ theme }) => {
          if (window !== window.top) return;
          try {
            localStorage.removeItem('jds-lang');
            if (theme === 'light') localStorage.setItem('jds-theme', 'light');
            else localStorage.removeItem('jds-theme');
          } catch {}
          window.__cspViolations = [];
          document.addEventListener('securitypolicyviolation', (e) => {
            window.__cspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
          });
          window.__i18nReady = false;
          document.addEventListener('i18n:changed', () => {
            window.__i18nReady = true;
          });
        }, { theme: mode.theme });
        modeContexts.set(mode.name, ctx);
      }),
    );

    const primaryDesktopMode = activeModes.find((m) => m.width >= 1024)?.name || null;
    const secondaryDesktopMode = activeModes.find((m) => m.width >= 1024 && m.name !== primaryDesktopMode)?.name || primaryDesktopMode;
    const primaryMobileMode = activeModes.find((m) => m.width < 768)?.name || null;
    const secondaryMobileMode = activeModes.find((m) => m.width < 768 && m.name !== primaryMobileMode)?.name || primaryMobileMode;
    const aboutCheckMode = secondaryDesktopMode || activeModes[0]?.name;

    const tasks = [];

    // Matrix tasks: interleave routes across modes so heavier pages start early across workers
    for (const route of activeRoutes) {
      for (const mode of activeModes) {
        tasks.push(async () => {
          const ctx = modeContexts.get(mode.name);
          const chrome = CHROME_DICT[mode.lang];
          const mainDict = MAIN_DICT[mode.lang];
          const isPrimaryDesktop = mode.name === primaryDesktopMode;
          const isPrimaryMobile = mode.name === primaryMobileMode;

          const page = await ctx.newPage();
          const cellErrors = [];
          let isClosing = false;
          attachPageListeners(page, cellErrors, () => isClosing);
          const briefNetBytes = new Map();
          const pendingNetBodies = [];
          if (route.startsWith('/work/')) {
            page.on('response', (res) => {
              if (!res.url().startsWith(baseUrl) || res.status() >= 400) return;
              pendingNetBodies.push(
                res.body().then((buf) => {
                  const u = new URL(res.url());
                  briefNetBytes.set(u.pathname, buf.length);
                }).catch(() => {}),
              );
            });
          }

          const enRoute = route === '/' ? '/en/' : `/en${route}`;
          const targetRoute = mode.lang === 'EN' ? enRoute : route;

          await gotoReady(page, `${baseUrl}${targetRoute}`, mode, cellErrors);
          if (route === '/') {
            await page.waitForFunction(
              () => document.querySelector('.hero')?.classList.contains('hero--fit'),
              { timeout: 3000 },
            ).catch(() => {});
          }

          const metrics = await page.evaluate((m) => {
            const csp = window.__cspViolations || [];
            const overflow = document.documentElement.scrollWidth - window.innerWidth;
            const navVersionCount = document.querySelectorAll('.nav__version').length;
            const footerVer = document.querySelector('.footer__meta .footer__version')?.textContent?.trim() || '';
            const navMarkRect = document.querySelector('.nav__logo .nav__mark')?.getBoundingClientRect();
            const wordmarkEl = document.querySelector('.nav__logo .nav__wordmark');
            const wordmarkRect = wordmarkEl?.getBoundingClientRect();
            const subText = wordmarkEl?.querySelector('small')?.textContent?.trim() || '';
            const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
            const dupIds = ids.length - new Set(ids).size;
            const themeAttr = document.documentElement.getAttribute('data-theme');
            const themeOk = m.theme === 'light' ? themeAttr === 'light' : themeAttr === null;
            const navStateCount = document.querySelectorAll('[data-nav-state]').length;
            const canonicalHref = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
            const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '';
            const ogLocale = document.querySelector('meta[property="og:locale"]')?.getAttribute('content') || '';
            const ogLocaleAlt = document.querySelector('meta[property="og:locale:alternate"]')?.getAttribute('content') || '';
            const hreflangs = Object.fromEntries(
              [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((el) => [
                el.getAttribute('hreflang') || '',
                el.getAttribute('href') || '',
              ]),
            );
            const langLabel = document.getElementById('langLabel')?.textContent?.trim() || '';
            const overlayLangLabel = document.getElementById('overlayLangLabel')?.textContent?.trim() || '';
            const activeDeskOpt = document.querySelector('#langPanel .nav__lang-option--active[aria-current="page"]')?.getAttribute('data-lang') || '';
            const activeOvOpt = document.querySelector('#overlayLang .nav__overlay-lang-option--active[aria-current="page"]')?.getAttribute('data-lang') || '';
            const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
            const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
            const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
            const twTitle = document.querySelector('meta[name="twitter:title"]')?.getAttribute('content') || '';
            const twDesc = document.querySelector('meta[name="twitter:description"]')?.getAttribute('content') || '';
            const emptyAlts = [...document.querySelectorAll('img')]
              .filter((img) => {
                if (img.getAttribute('aria-hidden') === 'true' || img.getAttribute('role') === 'presentation') return false;
                return !(img.getAttribute('alt') || '').trim();
              })
              .map((img) => ({
                src: img.getAttribute('src') || '',
                cls: img.className || '',
                key: img.getAttribute('data-i18n-alt') || '',
              }));
            const localCss = [...document.querySelectorAll('link[rel="stylesheet"][href]')]
              .map((el) => el.getAttribute('href') || '')
              .filter((h) => h.includes('assets/css/'));
            const localJs = [...document.querySelectorAll('script[src]')]
              .map((el) => el.getAttribute('src') || '')
              .filter((s) => s.includes('assets/js/'));
            const footerCols = [...document.querySelectorAll('.footer__map .footer__col')].map((col) => ({
              head: col.querySelector('.footer__col-head')?.textContent?.trim() || '',
              count: col.querySelectorAll('.footer__map-link').length,
            }));
            const navCta = document.querySelector('.nav__contact');
            const navCtaCs = navCta ? getComputedStyle(navCta) : null;
            const footerCta = document.querySelector('.footer__cta');
            const footerCtaCs = footerCta ? getComputedStyle(footerCta) : null;
            const footerLinkMeta = [...document.querySelectorAll('.footer__links a')].map((el) => {
              const cs = getComputedStyle(el);
              return {
                hasCtaClass: el.classList.contains('cta'),
                font: cs.fontFamily,
                weight: cs.fontWeight,
              };
            });
            const legacyCtaCount = document.querySelectorAll(
              '.cta, .cta__icon, .cta__label, .dl__cta-l, .dl__cta-i, .submit-icon, .submit-label, .rv-btn--primary',
            ).length;
            const legalCapsules = [...document.querySelectorAll('#legalChoices .capsule-cta')].map((el) => ({
              radius: parseFloat(getComputedStyle(el).borderRadius || '0'),
              chev: el.querySelectorAll('.capsule-cta__icon svg').length,
            }));
            const navTriggerTexts = [...document.querySelectorAll('.nav__center .nav__link')].map((el) => el.textContent.trim());
            return {
              csp,
              overflow,
              navVersionCount,
              footerVer,
              navMarkW: navMarkRect ? navMarkRect.width : 0,
              navMarkH: navMarkRect ? navMarkRect.height : 0,
              wordmarkH: wordmarkRect ? wordmarkRect.height : 999,
              subText,
              dupIds,
              themeOk,
              navStateCount,
              canonicalHref,
              ogUrl,
              ogLocale,
              ogLocaleAlt,
              hreflangs,
              langLabel,
              overlayLangLabel,
              activeDeskOpt,
              activeOvOpt,
              localAssets: [...localCss, ...localJs],
              title: document.title,
              metaDesc,
              ogTitle,
              ogDesc,
              twTitle,
              twDesc,
              emptyAlts,
              footerCols,
              navCtaText: navCta?.textContent?.trim() || '',
              navCtaFont: navCtaCs?.fontFamily || '',
              navCtaWeight: navCtaCs?.fontWeight || '',
              navCtaH: navCta ? navCta.getBoundingClientRect().height : 0,
              footerCtaText: footerCta?.textContent?.trim() || '',
              footerCtaFont: footerCtaCs?.fontFamily || '',
              footerCtaWeight: footerCtaCs?.fontWeight || '',
              footerLinkMeta,
              legacyCtaCount,
              legalCapsules,
              navTriggerTexts,
            };
          }, mode);

          if (metrics.csp.length) cellErrors.push(`CSP violations: ${metrics.csp.join('; ')}`);
          if (metrics.overflow > 1) cellErrors.push(`horizontal overflow: ${metrics.overflow}px`);
          if (metrics.navVersionCount > 0) cellErrors.push(`unexpected .nav__version elements: ${metrics.navVersionCount}`);
          if (metrics.footerVer !== canonical.footerVer) {
            cellErrors.push(`footer .footer__version mismatch: "${metrics.footerVer}" !== "${canonical.footerVer}"`);
          }
          if (metrics.legacyCtaCount > 0) cellErrors.push(`legacy .cta elements found (${metrics.legacyCtaCount})`);
          if (
            metrics.legalCapsules.length !== 2 ||
            metrics.legalCapsules.some((c) => c.radius < 999 || c.chev !== 2)
          ) {
            cellErrors.push(`#legalChoices CTA-D capsules invalid: ${JSON.stringify(metrics.legalCapsules)}`);
          }
          if (metrics.navMarkW < 20 || metrics.navMarkH < 20) cellErrors.push(`nav__mark size invalid: ${metrics.navMarkW}x${metrics.navMarkH}`);
          if (metrics.wordmarkH > 28) cellErrors.push(`nav__wordmark wrapped (height=${metrics.wordmarkH}px)`);
          if (metrics.subText !== chrome.chrome_wordmark_sub) {
            cellErrors.push(`wordmark sub mismatch: "${metrics.subText}" !== "${chrome.chrome_wordmark_sub}"`);
          }
          if (metrics.dupIds > 0) cellErrors.push(`duplicate DOM IDs: ${metrics.dupIds}`);
          if (!metrics.themeOk) cellErrors.push(`theme attribute mismatch for ${mode.theme}`);
          if (metrics.navStateCount > 0) cellErrors.push(`stale data-nav-state attributes: ${metrics.navStateCount}`);

          const expCanonUrl = `https://jdsaire.com${targetRoute}`;
          const expEsUrl = `https://jdsaire.com${route}`;
          const expEnUrl = `https://jdsaire.com${enRoute}`;
          const expOgLocale = mode.lang === 'ES' ? 'es_ES' : 'en_US';
          const expOgLocaleAlt = mode.lang === 'ES' ? 'en_US' : 'es_ES';
          if (metrics.canonicalHref !== expCanonUrl) {
            cellErrors.push(`canonical mismatch (${mode.lang}): "${metrics.canonicalHref}" !== "${expCanonUrl}"`);
          }
          if (metrics.ogUrl !== expCanonUrl) {
            cellErrors.push(`og:url mismatch (${mode.lang}): "${metrics.ogUrl}" !== "${expCanonUrl}"`);
          }
          if (metrics.ogLocale !== expOgLocale || metrics.ogLocaleAlt !== expOgLocaleAlt) {
            cellErrors.push(`og:locale mismatch (${mode.lang}): "${metrics.ogLocale}" / "${metrics.ogLocaleAlt}"`);
          }
          if (
            metrics.hreflangs.es !== expEsUrl ||
            metrics.hreflangs.en !== expEnUrl ||
            metrics.hreflangs['x-default'] !== expEnUrl
          ) {
            cellErrors.push(`hreflang alternates mismatch (${mode.lang}): ${JSON.stringify(metrics.hreflangs)}`);
          }
          if (
            metrics.langLabel !== mode.lang ||
            metrics.overlayLangLabel !== mode.lang ||
            metrics.activeDeskOpt !== mode.lang ||
            metrics.activeOvOpt !== mode.lang
          ) {
            cellErrors.push(`language switcher active state mismatch (${mode.lang}): ${JSON.stringify({ l: metrics.langLabel, ol: metrics.overlayLangLabel, d: metrics.activeDeskOpt, o: metrics.activeOvOpt })}`);
          }

          const badAssets = checkAssetCacheBust(metrics.localAssets, canonicalSemver, canonical.footerVer);
          if (badAssets.length) {
            cellErrors.push(`asset cache-bust parity check failed: ${badAssets.join(', ')}`);
          }

          const expCols = [
            [chrome.footer_col_briefs, canonical.footerColCounts[0]],
            [chrome.footer_col_services, canonical.footerColCounts[1]],
            [chrome.footer_col_profile, canonical.footerColCounts[2]],
            [chrome.footer_col_forms, canonical.footerColCounts[3]],
          ];
          if (
            metrics.footerCols.length !== 4 ||
            metrics.footerCols.some((c, idx) => c.head.toLowerCase() !== expCols[idx][0].toLowerCase() || c.count !== expCols[idx][1])
          ) {
            cellErrors.push(`footer 4-col mismatch (${mode.lang}): ${JSON.stringify(metrics.footerCols)}`);
          }

          if (mode.width >= 768) {
            const expNav = [chrome.nav_briefs, chrome.nav_services, chrome.nav_about];
            const gotNav = metrics.navTriggerTexts.map((t) => t.toLowerCase());
            if (gotNav.length !== 3 || expNav.some((w, idx) => gotNav[idx] !== w.toLowerCase())) {
              cellErrors.push(`desktop nav category mismatch (${mode.lang}): ${JSON.stringify(metrics.navTriggerTexts)}`);
            }
            if (
              metrics.navCtaText !== chrome.nav_cta ||
              !metrics.navCtaFont.includes('Archivo') ||
              Number(metrics.navCtaWeight) < 700 ||
              metrics.navCtaH > 44
            ) {
              cellErrors.push(`desktop nav__contact check failed: ${JSON.stringify({ t: metrics.navCtaText, f: metrics.navCtaFont, w: metrics.navCtaWeight, h: metrics.navCtaH })}`);
            }
          }

          if (metrics.footerCtaText) {
            if (
              metrics.footerCtaText !== chrome.chrome_nav_cta ||
              !metrics.footerCtaFont.includes('Archivo') ||
              Number(metrics.footerCtaWeight) !== 700
            ) {
              cellErrors.push(`footer__cta check failed: ${JSON.stringify({ t: metrics.footerCtaText, f: metrics.footerCtaFont, w: metrics.footerCtaWeight })}`);
            }
          }
          if (metrics.footerLinkMeta.some((fl) => fl.hasCtaClass || !fl.font.includes('Archivo') || Number(fl.weight) !== 500)) {
            cellErrors.push(`footer__link quiet hierarchy check failed: ${JSON.stringify(metrics.footerLinkMeta)}`);
          }

          const expHead = PAGE_HEADS[route]?.[mode.lang];
          if (!expHead) {
            cellErrors.push(`missing PAGE_HEADS dictionary mapping for ${route} (${mode.lang})`);
          } else {
            if (metrics.title !== expHead.title) {
              cellErrors.push(`title mismatch (${mode.lang}): "${metrics.title}" !== "${expHead.title}"`);
            }
            if (metrics.title.length > 60) {
              cellErrors.push(`title exceeds 60 chars (${mode.lang}): ${metrics.title.length} ("${metrics.title}")`);
            }
            if (route.startsWith('/work/') && !metrics.title.endsWith(' · Juan Diego Saire')) {
              cellErrors.push(`brief title suffix mismatch (${mode.lang}): "${metrics.title}"`);
            }
            if (metrics.metaDesc !== expHead.desc) {
              cellErrors.push(`meta description mismatch (${mode.lang}): "${metrics.metaDesc}" !== "${expHead.desc}"`);
            }
            if (metrics.metaDesc.length > 160) {
              cellErrors.push(`meta description exceeds 160 chars (${mode.lang}): ${metrics.metaDesc.length}`);
            }
            if (metrics.ogTitle !== expHead.title) {
              cellErrors.push(`og:title mismatch (${mode.lang}): "${metrics.ogTitle}" !== "${expHead.title}"`);
            }
            if (metrics.twTitle !== expHead.title) {
              cellErrors.push(`twitter:title mismatch (${mode.lang}): "${metrics.twTitle}" !== "${expHead.title}"`);
            }
            if (metrics.ogDesc !== expHead.ogDesc) {
              cellErrors.push(`og:description mismatch (${mode.lang}): "${metrics.ogDesc}" !== "${expHead.ogDesc}"`);
            }
            if (metrics.twDesc !== expHead.ogDesc) {
              cellErrors.push(`twitter:description mismatch (${mode.lang}): "${metrics.twDesc}" !== "${expHead.ogDesc}"`);
            }
            if (metrics.ogDesc.length > 160) {
              cellErrors.push(`og:description exceeds 160 chars (${mode.lang}): ${metrics.ogDesc.length}`);
            }
          }
          if (metrics.emptyAlts.length) {
            cellErrors.push(`non-decorative empty alt="" found (${mode.lang}): ${JSON.stringify(metrics.emptyAlts)}`);
          }

          if (route === '/') {
            if (screenshots === 'modals' || screenshots === 'all') {
              if (mode.name === 'desktop-es-dark') {
                await page.screenshot({ path: path.join(outDir, 'home-nav-dark.png'), clip: { x: 0, y: 0, width: 1440, height: 120 } });
              } else if (mode.name === 'desktop-en-light') {
                await page.screenshot({ path: path.join(outDir, 'home-nav-light.png'), clip: { x: 0, y: 0, width: 1440, height: 120 } });
              } else if (mode.name === 'mobile-es-dark') {
                await page.screenshot({ path: path.join(outDir, 'home-nav-mobile-dark.png'), clip: { x: 0, y: 0, width: 390, height: 120 } });
              }
            }
          }

          if (route === '/resume/') {
            const resumeCurrent = await page.evaluate(() => ({
              history: document.querySelector('.nav__overlay-subitem[data-nav-page="history/"]')?.getAttribute('aria-current'),
              resume: document.querySelector('.nav__overlay-subitem[data-nav-page="resume/"]')?.getAttribute('aria-current'),
            }));
            if (resumeCurrent.history !== null || resumeCurrent.resume !== 'page') {
              cellErrors.push(`resume overlay aria-current mismatch: ${JSON.stringify(resumeCurrent)}`);
            }
          }

          // /about/ -> /history/ redirect stub check (balanced onto secondary desktop mode)
          if (route === '/history/' && mode.name === aboutCheckMode) {
            const aboutRes = await ctx.request.get(`${baseUrl}/about/`);
            if (aboutRes.status() !== 200) {
              cellErrors.push(`/about/ redirect stub HTTP status ${aboutRes.status()} !== 200`);
            } else {
              const stubHtml = await aboutRes.text();
              if (!/http-equiv=["']refresh["']\s+content=["']0;\s*url=\.\.\/history\/["']/i.test(stubHtml)) {
                cellErrors.push('/about/ redirect stub missing meta refresh to ../history/');
              }
              if (!/rel=["']canonical["']\s+href=["']https:\/\/jdsaire\.com\/history\/["']/i.test(stubHtml)) {
                cellErrors.push('/about/ redirect stub canonical mismatch');
              }
              if (!/name=["']robots["']\s+content=["']noindex,\s*follow["']/i.test(stubHtml)) {
                cellErrors.push('/about/ redirect stub missing noindex, follow');
              }
            }
            const stubTab = await ctx.newPage();
            const stubCsp = [];
            stubTab.on('console', (m) => { if (m.type() === 'error') stubCsp.push(m.text()); });
            stubTab.on('pageerror', (e) => stubCsp.push(e.message));
            await stubTab.goto(`${baseUrl}/about/`, { waitUntil: 'load' });
            await stubTab.waitForURL('**/history/**', { timeout: 5000 }).catch(() => {});
            const landed = new URL(stubTab.url()).pathname;
            await stubTab.close();
            if (!landed.endsWith('/history/')) cellErrors.push(`/about/ did not redirect to /history/: landed=${landed}`);
            if (stubCsp.length) cellErrors.push(`/about/ redirect stub CSP/console errors: ${stubCsp.join('; ')}`);
          }

          // Desktop dropdowns (hover SR-7 + prism animation drill on primary desktop, light screenshot on modals/all)
          if (route === '/' && mode.width >= 1024 && (isPrimaryDesktop || screenshots === 'modals' || screenshots === 'all')) {
            await page.click('#workTrigger');
            await page.locator('#workMenu').waitFor({ state: 'visible' });
            if (isPrimaryDesktop) {
              const rest = await page.evaluate(() => {
                const menu = document.getElementById('workMenu');
                const card = menu?.querySelectorAll('.nav__card')[2];
                const nameEl = card?.querySelector('.nav__card-name');
                const tagEl = card?.querySelector('.nav__card-tag');
                const menuStyle = menu ? getComputedStyle(menu) : null;
                const anims = document.getAnimations().filter((a) => a instanceof CSSAnimation && menu && menu.contains(a.effect?.target) && a.playState === 'running').length;
                return {
                  prismCount: menu ? menu.querySelectorAll('.nav__card-icon.prism-ico').length : 0,
                  plCount: document.querySelectorAll('#jds-pl').length,
                  prCount: document.querySelectorAll('#jds-pr').length,
                  anims,
                  menuPad: menuStyle ? menuStyle.paddingTop : '',
                  menuRadius: menuStyle ? menuStyle.borderRadius : '',
                  nameColor: nameEl ? getComputedStyle(nameEl).color : '',
                  tagColor: tagEl ? getComputedStyle(tagEl).color : '',
                  tagBg: tagEl ? getComputedStyle(tagEl).backgroundColor : '',
                };
              });
              if (rest.prismCount !== canonical.workPrism) cellErrors.push(`desktop Briefs prism icon count ${rest.prismCount} !== ${canonical.workPrism}`);
              if (rest.plCount !== 1 || rest.prCount !== 1) cellErrors.push(`shared prism defs not unique: pl=${rest.plCount} pr=${rest.prCount}`);
              if (rest.anims !== 0) cellErrors.push(`desktop Briefs resting anims ${rest.anims} !== 0`);
              if (rest.menuPad !== '0px' || rest.menuRadius !== '0px') cellErrors.push(`desktop Briefs overlay SR-7 mismatch: pad=${rest.menuPad} radius=${rest.menuRadius}`);

              await page.locator('#workMenu .nav__card').nth(2).hover();
              await page.waitForFunction(() => {
                const menu = document.getElementById('workMenu');
                const card = menu?.querySelectorAll('.nav__card')[2];
                const tag = card?.querySelector('.nav__card-tag');
                const anims = document.getAnimations().filter((a) => a instanceof CSSAnimation && menu && menu.contains(a.effect?.target) && a.playState === 'running').length;
                return Boolean(tag && getComputedStyle(tag).backgroundColor === 'rgb(161, 0, 255)' && anims >= 1);
              }, { timeout: 1200 }).catch(() => {});

              const hov = await page.evaluate(() => {
                const menu = document.getElementById('workMenu');
                const card = menu?.querySelectorAll('.nav__card')[2];
                const nameEl = card?.querySelector('.nav__card-name');
                const tagEl = card?.querySelector('.nav__card-tag');
                const anims = document.getAnimations().filter((a) => a instanceof CSSAnimation && menu && menu.contains(a.effect?.target) && a.playState === 'running').length;
                return {
                  anims,
                  cardBg: card ? getComputedStyle(card).backgroundColor : '',
                  nameColor: nameEl ? getComputedStyle(nameEl).color : '',
                  tagColor: tagEl ? getComputedStyle(tagEl).color : '',
                  tagBg: tagEl ? getComputedStyle(tagEl).backgroundColor : '',
                };
              });
              if (hov.anims < 1) cellErrors.push(`desktop Briefs hover did not start animation (anims=${hov.anims})`);
              if (hov.nameColor === rest.nameColor) cellErrors.push(`desktop Briefs card-name color unchanged on hover: ${hov.nameColor}`);
              if (hov.tagColor === rest.tagColor) cellErrors.push(`desktop Briefs card-tag color unchanged on hover: ${hov.tagColor}`);
              if (hov.tagBg !== 'rgb(161, 0, 255)') cellErrors.push(`desktop Briefs card-tag chip background mismatch: ${hov.tagBg}`);
            } else {
              await page.locator('#workMenu .nav__card').nth(2).hover();
              await page.waitForFunction(() => {
                const tag = document.querySelectorAll('#workMenu .nav__card')[2]?.querySelector('.nav__card-tag');
                return tag && getComputedStyle(tag).backgroundColor === 'rgb(161, 0, 255)';
              }, { timeout: 1000 }).catch(() => {});
            }
            if (screenshots === 'modals' || screenshots === 'all') {
              await page.screenshot({ path: path.join(outDir, `v170-briefs-${mode.width}-${mode.theme}.png`), clip: { x: 0, y: 0, width: Math.min(mode.width, 1440), height: 420 } });
            }
            await page.keyboard.press('Escape');
            await page.mouse.move(0, 0);
            await page.locator('#workMenu').waitFor({ state: 'hidden' }).catch(() => {});

            if (isPrimaryDesktop) {
              for (const [label, trigSel, menuSel, expCount] of [
                ['Services', '#servicesTrigger', '#servicesMenu', canonical.servicesPrism],
                ['About', '#aboutTrigger', '#aboutMenu', canonical.aboutPrism],
              ]) {
                await page.click(trigSel);
                await page.locator(menuSel).waitFor({ state: 'visible' });
                const dRest = await page.evaluate((ms) => {
                  const m = document.querySelector(ms);
                  const msStyle = m ? getComputedStyle(m) : null;
                  const anims = document.getAnimations().filter((a) => a instanceof CSSAnimation && m && m.contains(a.effect?.target) && a.playState === 'running').length;
                  return {
                    prismCount: m ? m.querySelectorAll('.nav__card-icon.prism-ico').length : 0,
                    anims,
                    pad: msStyle ? msStyle.paddingTop : '',
                    radius: msStyle ? msStyle.borderRadius : '',
                  };
                }, menuSel);
                if (dRest.prismCount !== expCount) cellErrors.push(`desktop ${label} prism icon count ${dRest.prismCount} !== ${expCount}`);
                if (dRest.anims !== 0) cellErrors.push(`desktop ${label} resting anims ${dRest.anims} !== 0`);
                if (dRest.pad !== '0px' || dRest.radius !== '0px') cellErrors.push(`desktop ${label} overlay SR-7 mismatch: pad=${dRest.pad} radius=${dRest.radius}`);

                await page.locator(`${menuSel} .nav__card`).first().hover();
                await page.waitForFunction((ms) => {
                  const m = document.querySelector(ms);
                  return document.getAnimations().filter((a) => a instanceof CSSAnimation && m && m.contains(a.effect?.target) && a.playState === 'running').length >= 1;
                }, menuSel, { timeout: 1200 }).catch(() => {});

                const dHovAnims = await page.evaluate((ms) => {
                  const m = document.querySelector(ms);
                  return document.getAnimations().filter((a) => a instanceof CSSAnimation && m && m.contains(a.effect?.target) && a.playState === 'running').length;
                }, menuSel);
                if (dHovAnims < 1) cellErrors.push(`desktop ${label} hover did not start animation (anims=${dHovAnims})`);
                await page.keyboard.press('Escape');
                await page.mouse.move(0, 0);
                await page.locator(menuSel).waitFor({ state: 'hidden' }).catch(() => {});
              }
            }
          }

          // Mobile /history/ overlay icon count & active-row gating
          if (route === '/history/' && mode.width < 768) {
            const closedCheck = await page.evaluate(() => {
              const ov = document.getElementById('navOverlay');
              const anims = document.getAnimations().filter((a) => a instanceof CSSAnimation && ov && ov.contains(a.effect?.target) && a.playState === 'running').length;
              return {
                prismCount: ov ? ov.querySelectorAll('.nav__ov-icon.prism-ico').length : 0,
                anims,
              };
            });
            if (closedCheck.prismCount !== canonical.overlayPrism) {
              cellErrors.push(`mobile overlay prism icon count ${closedCheck.prismCount} !== ${canonical.overlayPrism}`);
            }
            if (closedCheck.anims !== 0) cellErrors.push(`mobile overlay closed running anims ${closedCheck.anims} !== 0`);

            if (isPrimaryMobile || screenshots === 'modals' || screenshots === 'all') {
              await page.click('#hamburger');
              await page.waitForSelector('#navOverlay.nav__overlay--open');
              await page.mouse.move(0, 0);
              await page.waitForFunction(() => {
                const ov = document.getElementById('navOverlay');
                const cur = ov?.querySelector('.nav__overlay-subitem.is-current');
                return Boolean(
                  cur &&
                  document.getAnimations().some((a) => a instanceof CSSAnimation && cur.contains(a.effect?.target) && a.playState === 'running'),
                );
              }, { timeout: 1000 }).catch(() => {});
              const openCheck = await page.evaluate(() => {
                const ov = document.getElementById('navOverlay');
                const aboutTrig = document.getElementById('overlayAboutTrigger');
                const aboutMenu = document.getElementById('overlayAboutMenu');
                const cur = ov?.querySelector('.nav__overlay-subitem.is-current');
                const running = document.getAnimations().filter((a) => a instanceof CSSAnimation && ov && ov.contains(a.effect?.target) && a.playState === 'running');
                const curAnims = running.filter((a) => cur && cur.contains(a.effect?.target)).length;
                const otherAnims = running.filter((a) => !cur || !cur.contains(a.effect?.target)).length;
                return {
                  aboutExpanded: aboutTrig?.getAttribute('aria-expanded') || '',
                  aboutHidden: aboutMenu ? aboutMenu.hidden : true,
                  curHref: cur?.getAttribute('data-nav-page') || '',
                  curAria: cur?.getAttribute('aria-current') || '',
                  curAnims,
                  otherAnims,
                };
              });
              if (openCheck.aboutExpanded !== 'true' || openCheck.aboutHidden) {
                cellErrors.push(`mobile /history/ #overlayAboutMenu not auto-expanded: ${JSON.stringify(openCheck)}`);
              }
              if (openCheck.curHref !== 'history/' || openCheck.curAria !== 'page') {
                cellErrors.push(`mobile /history/ active overlay row invalid: ${JSON.stringify(openCheck)}`);
              }
              if (openCheck.curAnims < 1) cellErrors.push('mobile /history/ active row not animating when overlay open');
              if (openCheck.otherAnims !== 0) cellErrors.push(`mobile overlay inactive rows running anims=${openCheck.otherAnims}`);
              if (screenshots === 'modals' || screenshots === 'all') {
                await page.screenshot({ path: path.join(outDir, `v170-mobile-history-${mode.width}-${mode.theme}.png`) });
              }
              await page.click('#hamburger');
              await page.waitForSelector('#navOverlay:not(.nav__overlay--open)').catch(() => {});
            }
          }

          // Mobile Services overlay auto-expand & active-only animation gating (balanced across mobile modes)
          const srvMobileTrack = SERVICE_TRACKS[route];
          const runSrvMobileOv = srvMobileTrack && mode.width < 768 && (
            screenshots === 'all' ||
            (srvMobileTrack.prefix === 'fde' && mode.name === primaryMobileMode) ||
            (srvMobileTrack.prefix === 'edu' && mode.name === secondaryMobileMode)
          );
          if (runSrvMobileOv) {
            await page.click('#hamburger');
            await page.waitForSelector('#navOverlay.nav__overlay--open');
            await page.mouse.move(0, 0);
            await page.waitForFunction(() => {
              const ov = document.getElementById('navOverlay');
              const cur = ov?.querySelector('.nav__overlay-subitem.is-current');
              return Boolean(
                cur &&
                document.getAnimations().some((a) => a instanceof CSSAnimation && cur.contains(a.effect?.target) && a.playState === 'running'),
              );
            }, { timeout: 1000 }).catch(() => {});
            const srvOvCheck = await page.evaluate(() => {
              const ov = document.getElementById('navOverlay');
              const srvTrig = document.getElementById('overlayServicesTrigger');
              const srvMenu = document.getElementById('overlayServicesMenu');
              const cur = ov?.querySelector('.nav__overlay-subitem.is-current');
              const running = document.getAnimations().filter((a) => a instanceof CSSAnimation && ov && ov.contains(a.effect?.target) && a.playState === 'running');
              const curAnims = running.filter((a) => cur && cur.contains(a.effect?.target)).length;
              const otherAnims = running.filter((a) => !cur || !cur.contains(a.effect?.target)).length;
              return {
                srvExpanded: srvTrig?.getAttribute('aria-expanded') || '',
                srvHidden: srvMenu ? srvMenu.hidden : true,
                curPage: cur?.getAttribute('data-nav-page') || '',
                curAria: cur?.getAttribute('aria-current') || '',
                curAnims,
                otherAnims,
              };
            });
            if (srvOvCheck.srvExpanded !== 'true' || srvOvCheck.srvHidden) {
              cellErrors.push(`mobile ${srvMobileTrack.tag} #overlayServicesMenu not auto-expanded: ${JSON.stringify(srvOvCheck)}`);
            }
            if (srvOvCheck.curPage !== srvMobileTrack.navPage || srvOvCheck.curAria !== 'page') {
              cellErrors.push(`mobile ${srvMobileTrack.tag} active overlay row invalid: ${JSON.stringify(srvOvCheck)}`);
            }
            if (srvOvCheck.curAnims < 1) cellErrors.push(`mobile ${srvMobileTrack.tag} active row not animating when overlay open`);
            if (srvOvCheck.otherAnims !== 0) cellErrors.push(`mobile ${srvMobileTrack.tag} overlay inactive rows running anims=${srvOvCheck.otherAnims}`);
            await page.click('#hamburger');
            await page.waitForSelector('#navOverlay:not(.nav__overlay--open)').catch(() => {});
          }

          // Design System checks (DOM checks on all modes; screenshots on modals/all)
          if (route === '/design-system/') {
            const dsCheck = await page.evaluate(() => {
              const darkEl = document.querySelector('.ds-icons--ui .nav__util-icon--dark');
              const lightEl = document.querySelector('.ds-icons--ui .nav__util-icon--light');
              const heroes = [...document.querySelectorAll('.ds-sec .ds-hero')].map((h) => {
                const cs = getComputedStyle(h);
                const em = h.querySelector('em');
                const emCs = em ? getComputedStyle(em) : null;
                return {
                  id: h.id,
                  transform: cs.textTransform,
                  emCount: h.querySelectorAll('em').length,
                  emText: em ? em.textContent.trim() : '',
                  emBg: emCs ? emCs.backgroundColor : '',
                };
              });
              const typeSubs = [...document.querySelectorAll('#ds-type .ds-sub')].map((el) => el.getAttribute('data-i18n'));
              const icoChev = document.querySelector('.ds-icons--ui .ds-ico-chev');
              const ld = document.querySelector('script[type="application/ld+json"]');
              let ldTypes = [];
              let faqMatch = false;
              if (ld) {
                try {
                  const graph = JSON.parse(ld.textContent)['@graph'] || [];
                  ldTypes = graph.map((n) => n['@type']);
                  const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
                  const visQs = [...document.querySelectorAll('#ds-faq .faq-ledger__q-text')].map((e) => e.textContent.trim());
                  const visAs = [...document.querySelectorAll('#ds-faq .faq-ledger__a')].map((e) => e.textContent.trim());
                  faqMatch = Boolean(
                    faqNode &&
                    Array.isArray(faqNode.mainEntity) &&
                    faqNode.mainEntity.length === 4 &&
                    faqNode.mainEntity.length === visQs.length &&
                    faqNode.mainEntity.every((q, i) => q.name === visQs[i] && q.acceptedAnswer && q.acceptedAnswer.text === visAs[i])
                  );
                } catch {}
              }
              return {
                hasBrand: Boolean(document.getElementById('ds-brand')),
                hasPatterns: Boolean(document.getElementById('ds-patterns')),
                hasEditorial: Boolean(document.getElementById('ds-editorial')),
                hasFaq: Boolean(document.getElementById('ds-faq')),
                idxCount: document.querySelectorAll('#idxList a').length,
                heroes,
                typeSubs,
                darkW: darkEl ? darkEl.getBoundingClientRect().width : 0,
                lightW: lightEl ? lightEl.getBoundingClientRect().width : 0,
                darkDisp: darkEl ? getComputedStyle(darkEl).display : 'none',
                lightDisp: lightEl ? getComputedStyle(lightEl).display : 'none',
                prismCount: document.querySelectorAll('#ds-icons .prism-ico').length,
                chevA: document.querySelectorAll('.ds-atom .capsule-cta__icon .chev__a').length,
                chevB: document.querySelectorAll('.ds-atom .capsule-cta__icon .chev__b').length,
                icoChevRadius: icoChev ? parseFloat(getComputedStyle(icoChev).borderRadius || '0') : 0,
                ctaRoleCards: document.querySelectorAll('.ds-cta-grid .ds-cta-card').length,
                ctaSpecsCount: document.querySelectorAll('.ds-cta-specs li').length,
                dsExtDemoCount: document.querySelectorAll('.ds-cta-grid .ds-ext-demo').length,
                dsIdxCards: document.querySelectorAll('.ds-idx-grid .ds-idx-card').length,
                dsIdxSpecs: document.querySelectorAll('.ds-idx-specs li').length,
                audioTags: document.querySelectorAll('audio').length,
                formActions: document.querySelectorAll('form[action]').length,
                faqItems: document.querySelectorAll('#ds-faq .faq-ledger__item').length,
                ldTypes,
                faqMatch,
              };
            });
            if (!dsCheck.hasBrand || !dsCheck.hasPatterns || !dsCheck.hasEditorial || !dsCheck.hasFaq) {
              cellErrors.push(`design-system missing required section(s): ${JSON.stringify({ hasBrand: dsCheck.hasBrand, hasPatterns: dsCheck.hasPatterns, hasEditorial: dsCheck.hasEditorial, hasFaq: dsCheck.hasFaq })}`);
            }
            if (dsCheck.idxCount !== 8) cellErrors.push(`design-system #idxList count ${dsCheck.idxCount} !== 8`);
            if (dsCheck.heroes.length !== 8) cellErrors.push(`design-system hero count ${dsCheck.heroes.length} !== 8`);
            for (const h of dsCheck.heroes) {
              if (h.transform !== 'none' || h.emCount !== 1 || !h.emText || h.emBg !== 'rgba(0, 0, 0, 0)') {
                cellErrors.push(`design-system SR-6 hero invalid (${h.id}): ${JSON.stringify(h)}`);
              }
            }
            if (dsCheck.typeSubs.join(',') !== 'ds_typeface_sub,ds_weights_sub,ds_type_scale_sub') {
              cellErrors.push(`design-system Typography order mismatch: ${dsCheck.typeSubs.join(',')}`);
            }
            if (dsCheck.darkW <= 20 || dsCheck.darkDisp === 'none') cellErrors.push(`design-system dark UI glyph hidden: ${JSON.stringify(dsCheck)}`);
            if (dsCheck.lightW <= 20 || dsCheck.lightDisp === 'none') cellErrors.push(`design-system light UI glyph hidden: ${JSON.stringify(dsCheck)}`);
            if (dsCheck.prismCount !== 9) cellErrors.push(`design-system #ds-icons prism count ${dsCheck.prismCount} !== 9`);
            if (dsCheck.chevA < 1 || dsCheck.chevB < 1 || dsCheck.icoChevRadius < 999) cellErrors.push(`design-system CTA-D micro-chevrons invalid: ${JSON.stringify(dsCheck)}`);
            if (dsCheck.ctaRoleCards !== 6 || dsCheck.ctaSpecsCount !== 4 || dsCheck.dsExtDemoCount !== 1) {
              cellErrors.push(`design-system #ds-cta-roles specimen mismatch: ${JSON.stringify(dsCheck)}`);
            }
            if (dsCheck.dsIdxCards !== 2 || dsCheck.dsIdxSpecs !== 5) {
              cellErrors.push(`design-system #ds-idx-chassis specimen mismatch: ${JSON.stringify(dsCheck)}`);
            }
            if (dsCheck.audioTags !== 0 || dsCheck.formActions !== 0) {
              cellErrors.push(`design-system static pattern violation: audio=${dsCheck.audioTags} formActions=${dsCheck.formActions}`);
            }
            if (dsCheck.faqItems !== 4 || !dsCheck.faqMatch) {
              cellErrors.push(`design-system FAQ parity mismatch: items=${dsCheck.faqItems} faqMatch=${dsCheck.faqMatch}`);
            }
            const reqLd = ['Person', 'WebSite', 'BreadcrumbList', 'CreativeWork', 'WebPage', 'FAQPage'];
            for (const t of reqLd) {
              if (!dsCheck.ldTypes.includes(t)) cellErrors.push(`design-system JSON-LD missing ${t}: ${dsCheck.ldTypes.join(',')}`);
            }
            if ((screenshots === 'modals' || screenshots === 'all') && mode.width >= 1024) {
              await page.locator('#ds-brand').screenshot({ path: path.join(outDir, `v171-ds-brand-${mode.width}-${mode.theme}.png`) });
              await page.locator('#ds-type').screenshot({ path: path.join(outDir, `v171-ds-type-${mode.width}-${mode.theme}.png`) });
              await page.locator('#ds-color .ds-head').screenshot({ path: path.join(outDir, `v171-ds-color-head-${mode.width}-${mode.theme}.png`) });
              await page.locator('#ds-icons').screenshot({ path: path.join(outDir, `v171-ds-icons-${mode.width}-${mode.theme}.png`) });
              await page.locator('#ds-atomic').screenshot({ path: path.join(outDir, `v171-ds-atomic-${mode.width}-${mode.theme}.png`) });
              await page.evaluate(() => {
                window.scrollTo({ top: 0, behavior: 'instant' });
                window.dispatchEvent(new Event('scroll'));
              });
              await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
              await page.waitForTimeout(150);
            }
          }

          // Contact / Feedback forms
          if (route === '/contact/' || route === '/feedback/') {
            const formCheck = await page.evaluate(() => {
              const btn = document.querySelector('#contact .submit-btn');
              const cs = btn ? getComputedStyle(btn) : null;
              const rect = btn ? btn.getBoundingClientRect() : { width: 0, height: 0 };
              const opts = [...document.querySelectorAll('#engagementType option')].map((o) => o.value);
              return {
                hasCapsule: Boolean(btn?.classList.contains('capsule-cta--focal')),
                radius: parseFloat(cs?.borderRadius || '0'),
                font: cs?.fontFamily || '',
                weight: Number(cs?.fontWeight || '0'),
                w: rect.width,
                h: rect.height,
                opts,
              };
            });
            if (!formCheck.hasCapsule || formCheck.radius < 999 || !formCheck.font.includes('Archivo') || formCheck.weight !== 700 || formCheck.h < 43.5) {
              cellErrors.push(`${route} .submit-btn CTA-D focal invalid: ${JSON.stringify(formCheck)}`);
            }
            if (route === '/contact/') {
              if (formCheck.opts.join(',') !== ',fde,educator,other') {
                cellErrors.push(`/contact/ #engagementType tracks mismatch: ${JSON.stringify(formCheck.opts)}`);
              }
              const optCheck = await page.evaluate(() => {
                const org = document.getElementById('contactOrg');
                const tl = document.getElementById('contactTimeline');
                return {
                  hasOrg: Boolean(org),
                  orgReq: Boolean(org?.required),
                  orgAuto: org?.getAttribute('autocomplete') || '',
                  hasTl: Boolean(tl),
                  tlReq: Boolean(tl?.required),
                  tlOpts: [...(tl?.options || [])].map((o) => o.value),
                };
              });
              if (!optCheck.hasOrg || optCheck.orgReq || optCheck.orgAuto !== 'organization' || !optCheck.hasTl || optCheck.tlReq || optCheck.tlOpts.join(',') !== ',immediate,1-3-months,exploring') {
                cellErrors.push(`/contact/ optional fields mismatch: ${JSON.stringify(optCheck)}`);
              }
            }
            if (route === '/feedback/') {
              const rpOpts = await page.evaluate(() => [...document.querySelectorAll('#reportPage option')].map((o) => o.value));
              for (const reqRoute of ['forward-deployed-engineer', 'ai-educator', 'feedback']) {
                if (!rpOpts.includes(reqRoute)) {
                  cellErrors.push(`/feedback/ #reportPage missing live route "${reqRoute}": ${JSON.stringify(rpOpts)}`);
                }
              }
              if (rpOpts.some((v) => /web-architect/.test(v))) {
                cellErrors.push(`/feedback/ #reportPage must exclude ai-web-architect: ${JSON.stringify(rpOpts)}`);
              }
            }
          }

          // Resume mobile CTA
          if (route === '/resume/' && mode.width < 768) {
            const rvCheck = await page.evaluate(() => {
              const btn = document.querySelector('.rv-btn');
              const cs = btn ? getComputedStyle(btn) : null;
              const rect = btn ? btn.getBoundingClientRect() : { width: 0, height: 0 };
              return {
                hasFocal: Boolean(btn?.classList.contains('capsule-cta--focal')),
                radius: parseFloat(cs?.borderRadius || '0'),
                weight: Number(cs?.fontWeight || '0'),
                h: rect.height,
                w: rect.width,
              };
            });
            if (!rvCheck.hasFocal || rvCheck.radius < 999 || rvCheck.weight !== 700 || rvCheck.h < 43.5) {
              cellErrors.push(`/resume/ mobile .rv-btn CTA-D focal invalid: ${JSON.stringify(rvCheck)}`);
            }
          }

          // History v1.9.0 Time Portal & SR-5 / Evolved Direction B checks
          if (route === '/history/') {
            await page.evaluate(async () => {
              const targets = [
                document.querySelector('#lab-manifesto .dl__slide:first-child .dl__img'),
                document.querySelector('#pre-lab-manifesto .dl__slide:first-child .dl__img'),
                document.querySelector('img[src*="microsoft-fullstack.webp"]'),
              ].filter(Boolean);
              for (const el of targets) {
                el.scrollIntoView({ behavior: 'instant', block: 'center' });
                await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
                const deadline = Date.now() + 1500;
                while ((!el.complete || el.naturalWidth === 0) && Date.now() < deadline) {
                  await new Promise((r) => setTimeout(r, 50));
                }
              }
              window.scrollTo({ top: 0, behavior: 'instant' });
              window.dispatchEvent(new Event('scroll'));
              await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 40)));
            });

            const histCheck = await page.evaluate(({ w, lang }) => {
              const ctas = [...document.querySelectorAll('.dl__cta.capsule-cta')];
              const hrefs = ctas.map((a) => a.getAttribute('href') || '');
              const activeCtas = [...document.querySelectorAll('.dl__slide:first-child .dl__cta.capsule-cta')];
              const activeCtasVisible = activeCtas.length === 2 && activeCtas.every((a) => {
                const cs = getComputedStyle(a);
                const r = a.getBoundingClientRect();
                return cs.display !== 'none' && cs.visibility !== 'hidden' && r.height >= 36 && r.width > 40;
              });
              const dlImgs = [...document.querySelectorAll('.dl__img')];
              const webpSrcsOk = dlImgs.length === 6 && dlImgs.every((img) =>
                /\/assets\/img\/history\/hist-(lab|pre)-0[123]-.+\.webp$/i.test(img.getAttribute('src') || ''),
              );
              const firstImgsLoaded = [
                document.querySelector('#lab-manifesto .dl__slide:first-child .dl__img'),
                document.querySelector('#pre-lab-manifesto .dl__slide:first-child .dl__img'),
              ].every((img) => img && img.complete && img.naturalWidth > 0);

              const labHeroPause = document.getElementById('labHeroPause');
              const hasPortalVideo = Boolean(document.getElementById('portalVideo'));
              const hasPortalPause = Boolean(document.getElementById('portalPause'));
              const labBgImg = getComputedStyle(document.querySelector('#lab .arc-hero__bg'), '::before').backgroundImage || '';
              const lpRect = labHeroPause ? labHeroPause.getBoundingClientRect() : null;

              const labItems = [...document.querySelectorAll('#lab-timeline .jr-item:not([data-skip])')];
              const preItems = [...document.querySelectorAll('#pre-lab-timeline .jr-item:not([data-skip])')];
              const isDesc = (list) => list.every((el, idx) => idx === 0 || Number(list[idx - 1].dataset.sort) >= Number(el.dataset.sort));
              const msImg = document.querySelector('img[src*="microsoft-fullstack.webp"]');

              const chipsVis = document.querySelectorAll('.jr-chips').length === 2 &&
                [...document.querySelectorAll('.jr-chips')].every((el) => getComputedStyle(el).display !== 'none');
              const selectVis = document.querySelectorAll('.jr-select').length === 2 &&
                [...document.querySelectorAll('.jr-select')].every((el) => getComputedStyle(el).display !== 'none');
              const clusterHosts = document.querySelectorAll('.jr-cluster-host').length;
              const clusters = document.querySelectorAll('.jr-cluster').length;
              const openWorkPanels = [...document.querySelectorAll('.jr-item[data-class="work"] .timeline__panel, .jr-item[data-class="build"] .timeline__panel')]
                .every((p) => getComputedStyle(p).display === 'block');

              const jumpPills = document.querySelectorAll('#lab-figures [data-tl-jump]').length;
              const storyBoards = document.querySelectorAll('.hlr--story').length;
              const figText = [...document.querySelectorAll('#lab-figures, #pre-lab-figures')].map((n) => n.textContent || '').join(' ');
              const hasLegacyDashMarker = /\[(?:M|SIM)\]/i.test(figText);
              const hasExactCount = figText.includes('1,781');
              const idxEnd = Boolean(document.querySelector('hr.arc-end[data-idx-end]'));

              const nextCards = [...document.querySelectorAll('#history-next .hist-next__card')];
              const nextHrefs = nextCards.map((a) => a.getAttribute('href') || '');
              const hasWebArchLink = [...document.querySelectorAll('main a[href]')].some((a) => /ai-web-architect/.test(a.getAttribute('href') || ''));

              let ldOk = false;
              try {
                const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent || '{}');
                const graph = Array.isArray(ld['@graph']) ? ld['@graph'] : [];
                const types = graph.map((n) => n['@type']);
                const banned = ['Product', 'Offer', 'AggregateRating', 'OfferCatalog', 'FAQPage'];
                const profileNode = graph.find((n) => n['@type'] === 'ProfilePage');
                const expUrl = `https://jdsaire.com/${lang === 'EN' ? 'en/' : ''}history/`;
                const expLang = lang === 'ES' ? 'es' : 'en';
                ldOk = ld['@context'] === 'https://schema.org' &&
                  types.includes('Person') &&
                  types.includes('WebSite') &&
                  types.includes('BreadcrumbList') &&
                  Boolean(profileNode) &&
                  profileNode.url === expUrl &&
                  profileNode.inLanguage === expLang &&
                  !banned.some((b) => types.includes(b));
              } catch {
                ldOk = false;
              }

              return {
                count: ctas.length,
                radii: ctas.map((a) => parseFloat(getComputedStyle(a).borderRadius || '0')),
                activeCtasVisible,
                hasFde: hrefs.includes('../services/forward-deployed-engineer/'),
                hasEdu: hrefs.includes('../services/ai-educator/'),
                webpSrcsOk,
                firstImgsLoaded,
                legacyTagCount: document.querySelectorAll('.dl__tag, .arc-th').length,
                imageryNoteCount: document.querySelectorAll('.imagery-note[data-i18n="ui_ai_imagery_note"]').length,
                hasHero1: Boolean(document.querySelector('#lab.arc-hero--lab .arc-hero__rail')),
                hasPortalHero: Boolean(document.querySelector('#pre-lab.arc-hero--portal .arc-hero__rail')),
                portalCleanOk: !hasPortalVideo && !hasPortalPause,
                labBgOk: window.innerWidth >= 768 ? labBgImg.includes('sec-history-800.webp') : !labBgImg.includes('sec-history-800.webp'),
                labPauseOk: Boolean(lpRect && lpRect.width >= 43.5 && lpRect.height >= 43.5),
                labCount: labItems.length,
                preCount: preItems.length,
                labDesc: isDesc(labItems),
                preDesc: isDesc(preItems),
                msBadgeW: msImg ? msImg.naturalWidth : 0,
                prismCount: document.querySelectorAll('.jr-prism').length,
                chipsVis,
                selectVis,
                clusterHosts,
                clusters,
                openWorkPanels,
                jumpPills,
                storyBoards,
                hasLegacyDashMarker,
                hasExactCount,
                idxEnd,
                nextCount: nextCards.length,
                hasWebArchLink,
                ldOk,
                w,
              };
            }, { w: mode.width, lang: mode.lang });

            if (
              histCheck.count !== 6 ||
              histCheck.radii.some((r) => r < 999) ||
              !histCheck.activeCtasVisible ||
              !histCheck.hasFde ||
              !histCheck.hasEdu ||
              !histCheck.webpSrcsOk ||
              !histCheck.firstImgsLoaded ||
              histCheck.legacyTagCount !== 0 ||
              histCheck.imageryNoteCount !== 2
            ) {
              cellErrors.push(`/history/ carousel/SR-5 check failed: ${JSON.stringify(histCheck)}`);
            }
            if (
              !histCheck.hasHero1 ||
              !histCheck.hasPortalHero ||
              !histCheck.portalCleanOk ||
              !histCheck.labBgOk ||
              !histCheck.labPauseOk ||
              histCheck.labCount !== 15 ||
              histCheck.preCount !== 12 ||
              !histCheck.labDesc ||
              !histCheck.preDesc ||
              histCheck.msBadgeW !== 160 ||
              histCheck.prismCount !== 3 ||
              histCheck.jumpPills !== 5 ||
              histCheck.storyBoards !== 2 ||
              histCheck.hasLegacyDashMarker ||
              !histCheck.hasExactCount ||
              !histCheck.idxEnd ||
              histCheck.nextCount !== 6 ||
              histCheck.hasWebArchLink ||
              !histCheck.ldOk
            ) {
              cellErrors.push(`/history/ v1.9.0 structural check failed: ${JSON.stringify(histCheck)}`);
            }
            if (mode.width >= 768) {
              if (!histCheck.chipsVis || histCheck.selectVis || histCheck.clusters < 1 || !histCheck.openWorkPanels) {
                cellErrors.push(`/history/ >=768px Evolved Direction B check failed: ${JSON.stringify(histCheck)}`);
              }
            } else if (histCheck.chipsVis || !histCheck.selectVis || histCheck.clusterHosts !== 0) {
              cellErrors.push(`/history/ <768px timeline parity check failed: ${JSON.stringify(histCheck)}`);
            }
          }

          // Services tracks
          const srvTrack = SERVICE_TRACKS[route];
          if (srvTrack) {
            const expSrv = srvTrack.head[mode.lang];
            const pfx = srvTrack.prefix;
            const srvCheck = await page.evaluate(({ lang, width, exp, pfx, slug }) => {
              const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
              const title = document.title.trim();
              const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
              const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
              const ogImg = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
              const canonicalUrl = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
              const sections = [`#${pfx}-hero`, `#${pfx}-pain`, `#${pfx}-model`, `#${pfx}-proof`, `#${pfx}-faq`, `#${pfx}-cta`]
                .filter((sel) => Boolean(document.querySelector(sel))).length;
              const ctas = [...document.querySelectorAll('main a.capsule-cta, main button.capsule-cta')];
                const focalHero = document.querySelector(`#${pfx}-hero a.capsule-cta--focal`);
                const noFunnelCta = !document.querySelector('nav[data-idx] a.idx__cta');
                const focalMid = document.querySelector('.srv-mid-cta a.capsule-cta--focal');
                const focalClose = document.querySelector(`#${pfx}-cta a.capsule-cta--focal`);
                const radii = ctas.map((a) => parseFloat(getComputedStyle(a).borderRadius || '0'));
                const smallVisible = [];
                if (width < 768) {
                  document.querySelectorAll(
                    'main a.capsule-cta, main button.capsule-cta, main .srv-kpi, main .idx__select, main .srv-story__tab, main .srv-icon-btn, main .srv-relay-node, main .srv-proof-dot, main summary.srv-reveal__btn, main summary.srv-faq__q',
                  ).forEach((el) => {
                  if (getComputedStyle(el).display === 'none' || el.getClientRects().length === 0) return;
                  const r = el.getBoundingClientRect();
                  if (r.width < 43.5 || r.height < 43.5) {
                    smallVisible.push(`${el.textContent.trim() || el.getAttribute('aria-label') || el.className}:${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
                  }
                });
              }
              const cueBannerCount = document.querySelectorAll('.srv-recruiter-cue').length;
              const tallDesktopHeadlines = width >= 1024
                ? [...document.querySelectorAll('main .srv-section .section__headline')]
                  .filter((el) => {
                    const cs = getComputedStyle(el);
                    const lh = parseFloat(cs.lineHeight || '0') || parseFloat(cs.fontSize || '32') * 1.1;
                    return el.getBoundingClientRect().height > lh * 2.25;
                  })
                  .map((el) => el.textContent.trim())
                : [];
              const frameRadii = [
                document.querySelector('.srv-hero__card'),
                document.querySelector('.srv-kpi'),
                document.querySelector('.srv-story'),
                document.querySelector('.relay.srv-relay'),
                document.querySelector('.srv-dcell'),
                document.querySelector('.srv-cred-bar'),
                document.querySelector('.srv-mid-cta'),
                document.querySelector('.srv-faq__item'),
                document.querySelector('.srv-close-card'),
              ].map((el) => (el ? parseFloat(getComputedStyle(el).borderRadius || '0') : -1));
              const zeroRadiusOk = frameRadii.every((r) => r === 0);
              const heroKpi2Text = norm(document.querySelectorAll(`#${pfx}-hero .srv-kpi__num`)[1]?.textContent);
              const proofNumTexts = [...document.querySelectorAll(`#${pfx}-proof .srv-dcell__n`)].map((el) => norm(el.textContent));
              const proofSignalsOk = pfx === 'edu'
                ? (heroKpi2Text.startsWith('29 ') && proofNumTexts.length === 4 && proofNumTexts[0] === '1,200+' &&
                  proofNumTexts[1].startsWith('29 ') && proofNumTexts[2] === '3.88 / 4' && proofNumTexts[3].startsWith('4 '))
                : (heroKpi2Text.startsWith('4 ') && proofNumTexts.length === 4 &&
                  proofNumTexts.every((t) => !t.includes('45/45') && !t.includes('44-cell') && !t.includes('44-celdas') && !t.includes('545')));
              const ldEl = document.querySelector('script[type="application/ld+json"]');
              let ldTypes = [];
              let ldFaq = [];
              let ldInLanguage = '';
              let ldErr = '';
              try {
                const parsed = JSON.parse(ldEl?.textContent || '{}');
                const collectTypes = (node, out) => {
                  if (!node || typeof node !== 'object') return;
                  if (Array.isArray(node)) {
                    node.forEach((item) => collectTypes(item, out));
                    return;
                  }
                  const t = node['@type'];
                  if (typeof t === 'string') out.push(t);
                  else if (Array.isArray(t)) t.forEach((x) => { if (typeof x === 'string') out.push(x); });
                  Object.values(node).forEach((v) => collectTypes(v, out));
                };
                const typeSet = [];
                collectTypes(parsed, typeSet);
                ldTypes = [...new Set(typeSet)];
                const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
                const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
                const webPageNode = graph.find((n) => n['@type'] === 'WebPage');
                ldInLanguage = webPageNode?.inLanguage || '';
                ldFaq = Array.isArray(faqNode?.mainEntity) ? faqNode.mainEntity : [];
              } catch (e) {
                ldErr = String(e);
              }
              const faqItems = [...document.querySelectorAll(`#${pfx}-faq .srv-faq__item`)];
              const domFaq = faqItems.map((d) => ({
                open: d.open,
                q: norm(d.querySelector('.srv-faq__q-text')?.textContent),
                a: norm(d.querySelector('.srv-faq__a')?.textContent),
              }));
              const faqSyncOk =
                ldFaq.length === domFaq.length &&
                ldFaq.every((q, idx) => norm(q.name) === domFaq[idx]?.q && norm(q.acceptedAnswer?.text) === domFaq[idx]?.a);
              const suffix = `contact/?service=${slug}`;
              return {
                title,
                metaDesc,
                ogDesc,
                ogImg,
                canonical: canonicalUrl,
                headOk: title === exp.title && metaDesc === exp.desc && ogDesc === exp.ogDesc &&
                  title.length <= 60 && metaDesc.length <= 160 && ogDesc.length <= 160,
                sections,
                heroKpis: document.querySelectorAll(`#${pfx}-hero .srv-kpi`).length,
                heroCard: Boolean(document.querySelector(`#${pfx}-hero .srv-hero__card`)),
                noBridgeSolid: !document.querySelector(`#${pfx}-hero .bridge__heading`),
                funnelBar: Boolean(document.querySelector('nav[data-idx]')) && noFunnelCta,
                funnelSteps: document.querySelectorAll('nav[data-idx] .idx__list a').length,
                funnelOpts: document.querySelectorAll('nav[data-idx] .idx__select option').length,
                storyTabs: document.querySelectorAll('[data-srv-story] [data-story-tab]').length,
                storyVisuals: document.querySelectorAll('[data-srv-story] [data-story-visual]').length,
                storyPanels: document.querySelectorAll('[data-srv-story] [data-story-panel]').length,
                storyKeys: document.querySelectorAll('[data-srv-story] .srv-story__key').length,
                storyCards: document.querySelectorAll('[data-srv-story] [data-story-card]').length,
                hasRelayChassis: Boolean(document.querySelector(`#${pfx}-model .relay.relay--solo.srv-relay`)),
                relayTabs: document.querySelectorAll('[data-srv-relay] [data-relay-tab]').length,
                relayVisibleNodes: [...document.querySelectorAll('[data-srv-relay] .srv-relay-node')].filter((n) => n.getClientRects().length > 0).length,
                relayPanels: document.querySelectorAll('[data-srv-relay] [data-relay-panel]').length,
                proofNums: proofNumTexts.length,
                proofDots: document.querySelectorAll(`#${pfx}-proof .srv-proof-dot`).length,
                proofSignalsOk,
                revealsCount: document.querySelectorAll('main details.srv-reveal').length,
                zeroRadiusOk,
                credPills: document.querySelectorAll(`#${pfx}-proof .srv-cred-bar .srv-pill`).length,
                faqTopics: document.querySelectorAll(`#${pfx}-faq .srv-faq__topic`).length,
                trustChips: document.querySelectorAll(`#${pfx}-cta .srv-close-card .srv-trust-chip`).length,
                ctaCount: ctas.length,
                radiiOk: radii.every((r) => r >= 999),
                focalOk: focalHero?.getAttribute('href')?.endsWith(suffix) &&
                  noFunnelCta &&
                  focalMid?.getAttribute('href')?.endsWith(suffix) &&
                  focalClose?.getAttribute('href')?.endsWith(suffix),
                smallVisible,
                cueBannerCount,
                tallDesktopHeadlines,
                ldErr,
                ldTypes,
                ldInLanguage,
                faqCount: domFaq.length,
                ldFaqCount: ldFaq.length,
                allFaqClosed: domFaq.every((x) => x.open === false),
                faqSyncOk,
              };
            }, { lang: mode.lang, width: mode.width, exp: expSrv, pfx, slug: srvTrack.serviceSlug });

            if (!srvCheck.headOk) cellErrors.push(`${srvTrack.tag} head meta parity/budget mismatch (${mode.lang}): ${JSON.stringify({ t: srvCheck.title, d: srvCheck.metaDesc, o: srvCheck.ogDesc })}`);
            if (srvCheck.ogImg !== `https://jdsaire.com/assets/img/og/${srvTrack.ogFile}?v=2`) cellErrors.push(`${srvTrack.tag} og:image mismatch: ${srvCheck.ogImg}`);
            if (srvCheck.canonical !== expCanonUrl) cellErrors.push(`${srvTrack.tag} canonical mismatch: ${srvCheck.canonical} !== ${expCanonUrl}`);
            if (srvCheck.ldInLanguage !== (mode.lang === 'ES' ? 'es' : 'en')) {
              cellErrors.push(`${srvTrack.tag} WebPage JSON-LD inLanguage mismatch: "${srvCheck.ldInLanguage}"`);
            }
            if (srvCheck.sections !== 6) cellErrors.push(`${srvTrack.tag} section count ${srvCheck.sections} !== 6`);
            if (srvCheck.heroKpis !== 3 || !srvCheck.heroCard || !srvCheck.noBridgeSolid) {
              cellErrors.push(`${srvTrack.tag} hero funnel structure invalid: ${JSON.stringify(srvCheck)}`);
            }
            if (!srvCheck.funnelBar || srvCheck.funnelSteps !== 4 || srvCheck.funnelOpts !== 4) {
              cellErrors.push(`${srvTrack.tag} sticky funnel bar invalid: ${JSON.stringify(srvCheck)}`);
            }
            if (srvCheck.storyTabs !== 3 || srvCheck.storyVisuals !== 3 || srvCheck.storyPanels !== 3 || srvCheck.storyKeys !== 0 || srvCheck.storyCards !== 0) {
              cellErrors.push(`${srvTrack.tag} storyboard trimmed structure invalid: ${JSON.stringify(srvCheck)}`);
            }
            if (!srvCheck.hasRelayChassis || srvCheck.relayTabs !== 4 || srvCheck.relayVisibleNodes !== 4 || srvCheck.relayPanels !== 4 || srvCheck.proofNums !== 4 || srvCheck.proofDots !== 4 || !srvCheck.proofSignalsOk || srvCheck.revealsCount !== 5 || !srvCheck.zeroRadiusOk || srvCheck.credPills !== 6 || srvCheck.trustChips !== 3) {
              cellErrors.push(`${srvTrack.tag} relay/proof/0px structure invalid: ${JSON.stringify(srvCheck)}`);
            }
            if (srvCheck.ctaCount < 11 || !srvCheck.radiiOk || !srvCheck.focalOk || srvCheck.smallVisible.length) {
              cellErrors.push(`${srvTrack.tag} CTA-D/touch-target check failed: ${JSON.stringify(srvCheck)}`);
            }
            if (srvCheck.cueBannerCount !== 0 || srvCheck.tallDesktopHeadlines.length) {
              cellErrors.push(`${srvTrack.tag} cue/headline standard failed: cue=${srvCheck.cueBannerCount} tall=${JSON.stringify(srvCheck.tallDesktopHeadlines)}`);
            }
            const reqTypes = ['Person', 'WebSite', 'BreadcrumbList', 'Service', 'WebPage', 'FAQPage'];
            const banTypes = ['Product', 'Offer', 'AggregateRating', 'OfferCatalog'];
            if (
              srvCheck.ldErr ||
              reqTypes.some((t) => !srvCheck.ldTypes.includes(t)) ||
              banTypes.some((t) => srvCheck.ldTypes.includes(t))
            ) {
              cellErrors.push(`${srvTrack.tag} JSON-LD check failed: ${JSON.stringify({ err: srvCheck.ldErr, types: srvCheck.ldTypes })}`);
            }
            if (srvCheck.faqCount !== 5 || srvCheck.faqTopics !== 5 || srvCheck.ldFaqCount !== 5 || !srvCheck.allFaqClosed || !srvCheck.faqSyncOk) {
              cellErrors.push(`${srvTrack.tag} FAQ / GEO sync failed: ${JSON.stringify(srvCheck)}`);
            }

            // Distribute heavy multi-click Service drills across the 4 modes (FDE on primary, EDU on secondary)
            const runSrvDrills = screenshots === 'all' || (
              mode.width >= 1024
                ? (pfx === 'fde' ? mode.name === primaryDesktopMode : mode.name === secondaryDesktopMode)
                : (pfx === 'fde' ? mode.name === primaryMobileMode : mode.name === secondaryMobileMode)
            );
            if (runSrvDrills) {
              await page.click('[data-srv-story] [data-story-tab="1"]');
              await page.click('[data-srv-story] [data-story-tab="2"]');
              const storySwitched = await page.evaluate(() => (
                document.querySelector('[data-srv-story] [data-story-tab="2"]')?.getAttribute('aria-selected') === 'true' &&
                document.querySelector('[data-srv-story] [data-story-panel="2"]')?.classList.contains('is-active') &&
                document.querySelector('[data-srv-story] [data-story-visual="2"]')?.classList.contains('is-active')
              ));
              await page.click('[data-srv-story] [data-story-tab="0"]');
              if (!storySwitched) cellErrors.push(`${srvTrack.tag} Storyboard interactive tab switch failed`);

              await page.click('[data-srv-relay] [data-relay-tab="2"]');
              await page.click('[data-srv-relay] [data-relay-tab="3"]');
              const relaySwitchedTo3 = await page.evaluate(() => {
                const t0 = document.querySelector('[data-srv-relay] [data-relay-tab="0"]');
                const t3 = document.querySelector('[data-srv-relay] [data-relay-tab="3"]');
                return Boolean(
                  t0 && !t0.classList.contains('is-active') &&
                  t3 && t3.classList.contains('is-active') &&
                  t3.getAttribute('aria-selected') === 'true' &&
                  document.querySelector('[data-srv-relay] [data-relay-panel="3"]')?.classList.contains('is-active')
                );
              });
              await page.click('[data-srv-relay] [data-relay-tab="0"]');
              const relayResetTo0 = await page.evaluate(() => {
                const t0 = document.querySelector('[data-srv-relay] [data-relay-tab="0"]');
                const t3 = document.querySelector('[data-srv-relay] [data-relay-tab="3"]');
                return Boolean(
                  t0 && t0.classList.contains('is-active') &&
                  t0.getAttribute('aria-selected') === 'true' &&
                  t3 && !t3.classList.contains('is-active') &&
                  document.querySelector('[data-srv-relay] [data-relay-panel="0"]')?.classList.contains('is-active')
                );
              });
              if (!relaySwitchedTo3 || !relayResetTo0) {
                cellErrors.push(`${srvTrack.tag} Relay stage toggle failed: to3=${relaySwitchedTo3} reset0=${relayResetTo0}`);
              }

              if (mode.width >= 1024) {
                await page.click(`#${pfx}-model .srv-reveals-row .srv-reveal:first-of-type summary.srv-reveal__btn`);
                await page.waitForFunction(() => document.getElementById('srvPanel')?.classList.contains('is-open'), { timeout: 1000 }).catch(() => {});
                const panelState = await page.evaluate((p) => {
                  const panel = document.getElementById('srvPanel');
                  const closeBtn = document.getElementById('srvPanelClose');
                  const title = document.getElementById('srvPanelTitle');
                  const slot = document.getElementById('srvPanelSlot');
                  const det = document.querySelector(`#${p}-model .srv-reveals-row .srv-reveal:first-of-type`);
                  return {
                    open: Boolean(panel && panel.classList.contains('is-open') && panel.getAttribute('aria-hidden') === 'false'),
                    detClosed: Boolean(det && det.open === false && det.classList.contains('is-panel-open')),
                    hasBodyStrong: Boolean(slot && slot.querySelector('.srv-reveal__body strong') && title?.textContent?.trim()),
                    radiusZero: Boolean(
                      panel && closeBtn &&
                      parseFloat(getComputedStyle(panel).borderRadius || '0') === 0 &&
                      parseFloat(getComputedStyle(closeBtn).borderRadius || '0') === 0
                    ),
                    noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
                  };
                }, pfx);
                if (!panelState.open || !panelState.detClosed || !panelState.hasBodyStrong || !panelState.radiusZero || !panelState.noOverflow) {
                  cellErrors.push(`${srvTrack.tag} Desktop right panel open state invalid: ${JSON.stringify(panelState)}`);
                }
                if (screenshots === 'all') {
                  await page.waitForTimeout(250);
                  await page.screenshot({ path: path.join(outDir, `${srvTrack.shotPrefix}-panel-${mode.name}.png`), fullPage: false });
                }
                await page.click(`#${pfx}-proof > .section__inner > details.srv-reveal > summary.srv-reveal__btn`);
                const swapped = await page.evaluate((p) => {
                  const panel = document.getElementById('srvPanel');
                  const modelDet = document.querySelector(`#${p}-model .srv-reveals-row .srv-reveal:first-of-type`);
                  const proofDet = document.querySelector(`#${p}-proof > .section__inner > details.srv-reveal`);
                  return Boolean(
                    panel && panel.classList.contains('is-open') &&
                    modelDet && !modelDet.classList.contains('is-panel-open') && modelDet.querySelector('.srv-reveal__body') &&
                    proofDet && proofDet.classList.contains('is-panel-open') && proofDet.open === false
                  );
                }, pfx);
                await page.click('#srvPanelClose');
                const closedByBtn = await page.evaluate((p) => {
                  const panel = document.getElementById('srvPanel');
                  const proofDet = document.querySelector(`#${p}-proof > .section__inner > details.srv-reveal`);
                  return Boolean(
                    panel && !panel.classList.contains('is-open') && panel.getAttribute('aria-hidden') === 'true' &&
                    proofDet && !proofDet.classList.contains('is-panel-open') && proofDet.querySelector('.srv-reveal__body')
                  );
                }, pfx);
                await page.click(`#${pfx}-pain details.srv-reveal summary.srv-reveal__btn`);
                await page.keyboard.press('Escape');
                const closedByEsc = await page.evaluate(() => !document.getElementById('srvPanel')?.classList.contains('is-open'));
                await page.click(`#${pfx}-pain details.srv-reveal summary.srv-reveal__btn`);
                await page.evaluate((p) => {
                  document.querySelector(`#${p}-pain .section__headline`)?.scrollIntoView({ block: 'center', behavior: 'instant' });
                }, pfx);
                await page.mouse.click(24, Math.round(mode.height * 0.5));
                const closedByOutside = await page.evaluate(() => !document.getElementById('srvPanel')?.classList.contains('is-open'));
                if (!swapped || !closedByBtn || !closedByEsc || !closedByOutside) {
                  cellErrors.push(`${srvTrack.tag} Desktop right panel swap/dismiss failed: swapped=${swapped} btn=${closedByBtn} esc=${closedByEsc} out=${closedByOutside}`);
                }
              } else {
                await page.click(`#${pfx}-model .srv-reveals-row .srv-reveal:first-of-type summary.srv-reveal__btn`);
                const boundaryOpen = await page.evaluate((p) => (
                  document.querySelector(`#${p}-model .srv-reveals-row .srv-reveal:first-of-type`)?.open === true &&
                  !document.getElementById('srvPanel')?.classList.contains('is-open')
                ), pfx);
                await page.click(`#${pfx}-model .srv-reveals-row .srv-reveal:first-of-type summary.srv-reveal__btn`);
                await page.click(`#${pfx}-proof > .section__inner > details.srv-reveal > summary.srv-reveal__btn`);
                const proofMoreOpen = await page.evaluate((p) => (
                  document.querySelector(`#${p}-proof > .section__inner > details.srv-reveal`)?.open === true &&
                  !document.getElementById('srvPanel')?.classList.contains('is-open')
                ), pfx);
                await page.click(`#${pfx}-proof > .section__inner > details.srv-reveal > summary.srv-reveal__btn`);
                if (!boundaryOpen || !proofMoreOpen) {
                  cellErrors.push(`${srvTrack.tag} Mobile inline <details> reveal toggle failed: boundary=${boundaryOpen} proof=${proofMoreOpen}`);
                }

                await page.click(`#${pfx}-proof .srv-proof-dot:nth-child(3)`);
                const dotSwitched = await page.waitForFunction((p) => {
                  const track = document.querySelector(`#${p}-proof [data-srv-proof-track]`);
                  const dot = document.querySelector(`#${p}-proof .srv-proof-dot:nth-child(3)`);
                  const card = track?.children?.[2];
                  if (!track || !dot || !card) return false;
                  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
                  const rawTarget = Math.max(0, card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2);
                  const target = Math.min(maxScroll, rawTarget);
                  return (
                    Math.abs(track.scrollLeft - target) < 12 &&
                    dot.classList.contains('is-active') &&
                    dot.getAttribute('aria-selected') === 'true'
                  );
                }, pfx, { timeout: 2500 }).then(() => true).catch(() => false);
                await page.click(`#${pfx}-proof .srv-proof-dot:first-child`);
                await page.evaluate((p) => {
                  const t = document.querySelector(`#${p}-proof [data-srv-proof-track]`);
                  if (t) t.scrollTo({ left: 0, behavior: 'instant' });
                }, pfx);
                if (!dotSwitched) cellErrors.push(`${srvTrack.tag} Proof mobile swipe dot switch failed`);
              }

              await page.click(`#${pfx}-faq .srv-faq__item:first-of-type summary.srv-faq__q`);
              const firstOpened = await page.evaluate((p) => document.querySelectorAll(`#${p}-faq .srv-faq__item`)[0]?.open === true, pfx);
              await page.click(`#${pfx}-faq .srv-faq__item:first-of-type summary.srv-faq__q`);
              const firstClosed = await page.evaluate((p) => document.querySelectorAll(`#${p}-faq .srv-faq__item`)[0]?.open === false, pfx);
              if (!firstOpened || !firstClosed) {
                cellErrors.push(`${srvTrack.tag} <details> FAQ toggle failed: opened=${firstOpened} closed=${firstClosed}`);
              }

              if (screenshots === 'all') {
                await page.evaluate(() => {
                  if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
                });
                await page.mouse.move(0, 0);
                await page.waitForTimeout(250);
                await page.locator(`#${pfx}-pain .srv-story`).screenshot({ path: path.join(outDir, `${srvTrack.shotPrefix}-storyboard-${mode.name}.png`) });
                await page.locator(`#${pfx}-model .srv-relay`).screenshot({ path: path.join(outDir, `${srvTrack.shotPrefix}-relay-${mode.name}.png`) });
                await page.locator(`#${pfx}-proof .srv-proof-reel`).screenshot({ path: path.join(outDir, `${srvTrack.shotPrefix}-proof-${mode.name}.png`) });
                await page.locator(`#${pfx}-cta .srv-close-card`).screenshot({ path: path.join(outDir, `${srvTrack.shotPrefix}-close-${mode.name}.png`) });
              }
              await page.evaluate(() => {
                window.scrollTo({ top: 0, behavior: 'instant' });
                window.dispatchEvent(new Event('scroll'));
              });
              await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
              await page.waitForTimeout(150);
            }
          }

          // Work briefs
          if (route.startsWith('/work/')) {
            const briefCheck = await page.evaluate(({ w, routePath, chromeDict, exp, lang }) => {
              const setCtas = [...document.querySelectorAll('.ctaset .capsule-cta')];
              const dlCtas = [...document.querySelectorAll('.dl__cta.capsule-cta')];
              const smallVisible = [];
              if (w < 768) {
                document.querySelectorAll('main a.capsule-cta, main button.capsule-cta').forEach((el) => {
                  if (getComputedStyle(el).display === 'none' || el.getClientRects().length === 0) return;
                  const r = el.getBoundingClientRect();
                  if (r.width < 43.5 || r.height < 43.5) {
                    smallVisible.push(`${el.textContent.trim()}:${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
                  }
                });
              }
              const cardMap = {
                accreditapass: 1,
                'trust-verify-brief': 2,
                airport: 3,
                'portfolio-evolution': 4,
              };
              const selfSlug = routePath.replace(/^\/work\/|\/$/g, '');
              const moreSlides = [...document.querySelectorAll('.brief-more .dl__slide')];
              let selfLinks = 0;
              const moreErrors = [];
              const seenSlugs = new Set();
              for (const slide of moreSlides) {
                const img = slide.querySelector('img.dl__img');
                const cta = slide.querySelector('a.dl__cta');
                const href = cta?.getAttribute('href') || '';
                const slug = href.replace(/^\.\.\//, '').replace(/\/$/, '');
                if (slug === selfSlug) {
                  selfLinks += 1;
                }
                if (seenSlugs.has(slug)) {
                  moreErrors.push(`duplicate slide target "${slug}"`);
                }
                seenSlugs.add(slug);
                const cardNum = cardMap[slug];
                if (!cardNum) {
                  moreErrors.push(`unknown slide target "${href}"`);
                  continue;
                }
                const alt = img?.getAttribute('alt') || '';
                const label = cta?.querySelector('.capsule-cta__label')?.textContent?.trim() || '';
                const aria = cta?.getAttribute('aria-label') || '';
                const expAlt = chromeDict[`work_card${cardNum}_img_alt`];
                const expLabel = chromeDict[`work_card${cardNum}_cta`];
                const expAria = chromeDict[`work_card${cardNum}_cta_aria`];
                if (!alt || alt !== expAlt) moreErrors.push(`card${cardNum} img alt mismatch: "${alt}" !== "${expAlt}"`);
                if (!label || label !== expLabel) moreErrors.push(`card${cardNum} cta mismatch: "${label}" !== "${expLabel}"`);
                if (!aria || aria !== expAria) moreErrors.push(`card${cardNum} aria mismatch: "${aria}" !== "${expAria}"`);
                const srcAttr = img?.getAttribute('src') || '';
                const srcsetAttr = img?.getAttribute('srcset') || '';
                const wAttr = img?.getAttribute('width') || '';
                const hAttr = img?.getAttribute('height') || '';
                if (!/^(\.\.\/)+assets\/img\/work\/more-0[1-4]-[a-z]+-800\.webp$/.test(srcAttr)) {
                  moreErrors.push(`card${cardNum} src not 3:2 more WebP: "${srcAttr}"`);
                }
                if (!/-480\.webp\s+480w/.test(srcsetAttr) || !/-800\.webp\s+800w/.test(srcsetAttr)) {
                  moreErrors.push(`card${cardNum} srcset missing 480w/800w variants: "${srcsetAttr}"`);
                }
                if (wAttr !== '800' || hAttr !== '533') {
                  moreErrors.push(`card${cardNum} dims mismatch: ${wAttr}x${hAttr}`);
                }
              }
              const moreLegacyTags = document.querySelectorAll('.brief-more .dl__tag').length;
              const moreImageryNotes = document.querySelectorAll('.brief-more .imagery-note[data-i18n="ui_ai_imagery_note"]').length;
              if (moreLegacyTags !== 0) moreErrors.push(`legacy .dl__tag count in .brief-more: ${moreLegacyTags}`);
              if (moreImageryNotes !== 1) moreErrors.push(`.imagery-note count in .brief-more: ${moreImageryNotes}`);

              const h1Text = document.querySelector('h1.hero__h1')?.textContent?.trim() || '';
              const deckText = document.querySelector('.hero__deck')?.textContent?.trim() || '';
              const heroTokens = {
                accreditapass: ['AccreditaPass'],
                'trust-verify-brief': ['Trust & Verify'],
                airport: ['TUUA Transfer'],
                'portfolio-evolution': ['jdsaire.com'],
              };
              const combinedHero = `${h1Text} ${deckText}`;
              const reqTokens = heroTokens[selfSlug] || [];
              const heroClarityOk = Boolean(
                exp &&
                h1Text === exp.heroTitle &&
                deckText === exp.heroDeck &&
                reqTokens.every((tok) => combinedHero.toLowerCase().includes(tok.toLowerCase())) &&
                (selfSlug !== 'trust-verify-brief' || !combinedHero.includes('Yape Trust & Verify')),
              );

              const normTxt = (s) => (s || '').replace(/\s+/g, ' ').trim();
              let ldErr = '';
              let ldGraphOk = false;
              let ldBanned = [];
              let faqCheckOk = true;
              let faqCheckErr = '';
              try {
                const parsed = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent || '{}');
                const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
                const collectTypes = (node, out) => {
                  if (!node || typeof node !== 'object') return;
                  if (Array.isArray(node)) {
                    node.forEach((item) => collectTypes(item, out));
                    return;
                  }
                  const t = node['@type'];
                  if (typeof t === 'string') out.push(t);
                  else if (Array.isArray(t)) t.forEach((x) => { if (typeof x === 'string') out.push(x); });
                  Object.values(node).forEach((v) => collectTypes(v, out));
                };
                const typeSet = [];
                collectTypes(parsed, typeSet);
                const banTypes = ['Product', 'Offer', 'AggregateRating', 'OfferCatalog'];
                ldBanned = banTypes.filter((t) => typeSet.includes(t));
                const faqNodes = graph.filter((n) => n['@type'] === 'FAQPage');
                const allFaqTypeCount = typeSet.filter((t) => t === 'FAQPage').length;
                if (allFaqTypeCount > 0) {
                  const visibleFaqItems = [...document.querySelectorAll('.brief-faq details')].filter((el) => {
                    if (el.closest('[hidden]')) return false;
                    const cs = getComputedStyle(el);
                    return cs.display !== 'none' && cs.visibility !== 'hidden';
                  });
                  const faqNode = faqNodes[0];
                  const ldFaq = Array.isArray(faqNode?.mainEntity) ? faqNode.mainEntity : [];
                  const domFaq = visibleFaqItems.map((d) => {
                    const qEl = d.querySelector('.brief-faq__q-text') || d.querySelector('summary');
                    const aEl = d.querySelector('.brief-faq__a');
                    const aText = aEl
                      ? normTxt(aEl.textContent)
                      : normTxt([...d.children].filter((c) => c.tagName !== 'SUMMARY').map((c) => c.textContent).join(' '));
                    return { q: normTxt(qEl?.textContent), a: aText };
                  });
                  if (
                    allFaqTypeCount !== 1 ||
                    faqNodes.length !== 1 ||
                    domFaq.length === 0 ||
                    ldFaq.length !== domFaq.length ||
                    !ldFaq.every((q, idx) => normTxt(q.name) === domFaq[idx]?.q && normTxt(q.acceptedAnswer?.text) === domFaq[idx]?.a)
                  ) {
                    faqCheckOk = false;
                    faqCheckErr = `FAQPage mismatch: types=${allFaqTypeCount} nodes=${faqNodes.length} ld=${ldFaq.length} dom=${domFaq.length}`;
                  }
                }
                const localePfx = lang === 'EN' ? '/en' : '';
                const expLang = lang === 'ES' ? 'es' : 'en';
                const person = graph.find((n) => n['@type'] === 'Person' && n['@id'] === 'https://jdsaire.com/#person');
                const website = graph.find((n) => n['@type'] === 'WebSite' && n['@id'] === 'https://jdsaire.com/#website');
                const breadcrumb = graph.find((n) => n['@type'] === 'BreadcrumbList' && n['@id'] === `https://jdsaire.com${localePfx}/work/${selfSlug}/#breadcrumb`);
                const article = graph.find((n) => n['@type'] === 'Article' && n['@id'] === `https://jdsaire.com${localePfx}/work/${selfSlug}/#article`);
                ldGraphOk = Boolean(
                  parsed['@context'] === 'https://schema.org' &&
                  person &&
                  website &&
                  breadcrumb &&
                  article &&
                  article.inLanguage === expLang &&
                  article.author?.['@id'] === 'https://jdsaire.com/#person' &&
                  article.publisher?.['@id'] === 'https://jdsaire.com/#person' &&
                  article.isPartOf?.['@id'] === 'https://jdsaire.com/#website' &&
                  article.datePublished &&
                  article.dateModified &&
                  article.about &&
                  Array.isArray(article.mentions) &&
                  article.mentions.length > 0,
                );
              } catch (e) {
                ldErr = String(e);
              }

              const imgPaths = [...new Set(
                [...document.querySelectorAll('img[src]')].map((img) => new URL(img.getAttribute('src'), location.href).pathname),
              )];
              const criticalImgPaths = [...new Set(
                [...document.querySelectorAll('img[src]')]
                  .filter((img) => img.getAttribute('loading') !== 'lazy')
                  .map((img) => new URL(img.getAttribute('src'), location.href).pathname),
              )];

              return {
                setCount: setCtas.length,
                dlCount: dlCtas.length,
                radii: [...setCtas, ...dlCtas].map((el) => parseFloat(getComputedStyle(el).borderRadius || '0')),
                smallVisible,
                moreCount: moreSlides.length,
                selfLinks,
                moreErrors,
                heroClarityOk,
                h1Text,
                deckText,
                ldErr,
                ldGraphOk,
                ldBanned,
                faqCheckOk,
                faqCheckErr,
                imgPaths,
                criticalImgPaths,
              };
            }, { w: mode.width, routePath: route, chromeDict: chrome, exp: expHead, lang: mode.lang });
            if (
              briefCheck.setCount < 2 ||
              briefCheck.dlCount < 3 ||
              briefCheck.radii.some((r) => r < 999) ||
              briefCheck.smallVisible.length ||
              briefCheck.moreCount !== 3 ||
              briefCheck.selfLinks !== 0 ||
              briefCheck.moreErrors.length
            ) {
              cellErrors.push(`${route} brief CTA-D/cross-brief check failed: ${JSON.stringify(briefCheck)}`);
            }
            if (!briefCheck.heroClarityOk) {
              cellErrors.push(`${route} brief hero clarity mismatch (${mode.lang}): ${JSON.stringify({ h1: briefCheck.h1Text, deck: briefCheck.deckText })}`);
            }
            if (briefCheck.ldErr || !briefCheck.ldGraphOk || briefCheck.ldBanned.length || !briefCheck.faqCheckOk) {
              cellErrors.push(`${route} brief JSON-LD @graph check failed: ${JSON.stringify({ err: briefCheck.ldErr, ok: briefCheck.ldGraphOk, banned: briefCheck.ldBanned, faqOk: briefCheck.faqCheckOk, faqErr: briefCheck.faqCheckErr })}`);
            }
            if (route.endsWith('/work/trust-verify-brief/')) {
              const b02Check = await page.evaluate((langCode) => {
                const simEl = document.querySelector('.sim-notice');
                const simVisible = Boolean(simEl && getComputedStyle(simEl).display !== 'none');
                const psCount = document.querySelectorAll('.proofstrip .proofstrip__item').length;
                const act3Slides = [...document.querySelectorAll('#act3 .dl__slide')];
                const act3Bad = [];
                act3Slides.forEach((s, idx) => {
                  const img = s.querySelector('img.dl__img');
                  const src = img?.getAttribute('src') || '';
                  const srcset = img?.getAttribute('srcset') || '';
                  const w = img?.getAttribute('width') || '';
                  const h = img?.getAttribute('height') || '';
                  if (!/^(\.\.\/)+assets\/img\/briefs\/trust-verify\/b02-s[1-3]-[a-z]+-800\.webp$/.test(src)) {
                    act3Bad.push(`slide${idx + 1} src=${src}`);
                  }
                  if (!/-480\.webp\s+480w/.test(srcset) || !/-800\.webp\s+800w/.test(srcset)) {
                    act3Bad.push(`slide${idx + 1} srcset=${srcset}`);
                  }
                  if (w !== '800' || h !== '533') act3Bad.push(`slide${idx + 1} dims=${w}x${h}`);
                });
                const act3Tags = document.querySelectorAll('#act3 .dl__tag').length;
                const act3Notes = document.querySelectorAll('#act3 .imagery-note[data-i18n="ui_ai_imagery_note"]').length;
                const expBadge = langCode === 'ES' ? 'Simulado' : 'Simulated';
                const specimens = [...document.querySelectorAll('#act3 .ui-specimen')];
                const expSrcs = ['img/ui-preview-entry.webp', 'img/ui-preview-verdict.webp'];
                const specimenBadgesOk = specimens.length === 2 && specimens.every((el, idx) => {
                  const b = el.querySelector('.ui-specimen__badge');
                  const img = el.querySelector('img');
                  return (
                    b &&
                    b.textContent.trim() === expBadge &&
                    img &&
                    (img.getAttribute('src') || '').endsWith(expSrcs[idx]) &&
                    img.getAttribute('width') === '390' &&
                    img.getAttribute('height') === '844'
                  );
                });
                const iphoneFrames = document.querySelectorAll('#act3 .ui-specimen .iphone17-frame').length;
                const act3RepoHref = document.querySelector('#act3 > .container > .ctaset a')?.getAttribute('href') || '';
                const act3RepoOk = act3RepoHref.includes('github.com/jdsaire/trust-verify');
                const proofStack = document.querySelector('#act4 .act4-proof-stack');
                const proofStackVisible = Boolean(proofStack && getComputedStyle(proofStack).display !== 'none');
                const execDefCount = document.querySelectorAll('#act4 .exec-def').length;
                const cardCodeCount = document.querySelectorAll('#act4 .card__x code').length;
                const visibleProofTables = document.querySelectorAll('#act4 .act4-proof-stack > .proof-table-wrap .proof-table').length;
                const archDeepItems = document.querySelectorAll('#act4 .arch-deep details').length;
                const smNodes = document.querySelectorAll('#act4 .arch-deep .sm-strip .sm-node').length;
                const defectCount = document.querySelectorAll('#act4 .arch-deep .defect-callout').length;
                const deepProofTables = document.querySelectorAll('#act4 .arch-deep .proof-table').length;
                const dashStory = Boolean(document.querySelector('#act6 .hlr.hlr--story.hlr--3'));
                const dashFirstN = document.querySelector('#act6 .hl__item .hl__n')?.textContent?.trim() || '';
                const faqCount = document.querySelectorAll('#act7 .brief-faq details').length;
                const convHrefs = [...document.querySelectorAll('#act7 .brief-conv a[href]')].map((a) => a.getAttribute('href') || '');
                const convOk = convHrefs.some((h) => h.includes('services/forward-deployed-engineer/')) && convHrefs.some((h) => h.includes('resume/'));
                return {
                  simVisible,
                  psCount,
                  act3Count: act3Slides.length,
                  act3Bad,
                  act3Tags,
                  act3Notes,
                  specimenBadgesOk,
                  iphoneFrames,
                  act3RepoOk,
                  proofStackVisible,
                  execDefCount,
                  cardCodeCount,
                  visibleProofTables,
                  archDeepItems,
                  smNodes,
                  defectCount,
                  deepProofTables,
                  dashStory,
                  dashFirstN,
                  faqCount,
                  convOk,
                };
              }, mode.lang);
              if (
                b02Check.simVisible !== (mode.width >= 768) ||
                b02Check.psCount !== 4 ||
                b02Check.act3Count !== 3 ||
                b02Check.act3Bad.length ||
                b02Check.act3Tags !== 0 ||
                b02Check.act3Notes !== 1 ||
                !b02Check.specimenBadgesOk ||
                b02Check.iphoneFrames !== 2 ||
                !b02Check.act3RepoOk ||
                !b02Check.proofStackVisible ||
                b02Check.execDefCount !== 0 ||
                b02Check.cardCodeCount !== 0 ||
                b02Check.visibleProofTables !== 1 ||
                b02Check.archDeepItems !== 3 ||
                b02Check.smNodes !== 6 ||
                b02Check.defectCount !== 1 ||
                b02Check.deepProofTables !== 1 ||
                !b02Check.dashStory ||
                b02Check.dashFirstN !== '52/52' ||
                b02Check.faqCount !== 3 ||
                !b02Check.convOk
              ) {
                cellErrors.push(`${route} Brief 02 v1.11.x contract check failed (${mode.lang}): ${JSON.stringify(b02Check)}`);
              }
            }
            await Promise.allSettled(pendingNetBodies);
            // Keep per-file image byte verification separate from briefNetBytes so lazy carousel images
            // fetched out-of-band do not inflate the initial-load transfer budget check.
            const fetchedImgBytes = new Map(briefNetBytes);
            for (const imgPath of briefCheck.imgPaths) {
              if (!fetchedImgBytes.has(imgPath)) {
                const res = await fetch(`${baseUrl}${imgPath}`);
                if (res.status !== 200) {
                  cellErrors.push(`${route} brief img fetch HTTP ${res.status}: ${imgPath}`);
                } else {
                  const buf = Buffer.from(await res.arrayBuffer());
                  fetchedImgBytes.set(imgPath, buf.length);
                }
              }
              const imgBytes = fetchedImgBytes.get(imgPath) || 0;
              const fileCap = /-480\.webp$/i.test(imgPath) ? 61440 : 122880;
              if (imgBytes <= 0 || imgBytes > fileCap) {
                cellErrors.push(`${route} brief img byte budget exceeded (${imgBytes} B > ${fileCap} B): ${imgPath}`);
              }
            }
            const criticalImgBytes = briefCheck.criticalImgPaths.reduce((acc, p) => acc + (fetchedImgBytes.get(p) || 0), 0);
            if (criticalImgBytes > 163840) {
              cellErrors.push(`${route} brief critical non-lazy img budget exceeded: ${criticalImgBytes} B > 163840 B`);
            }
            const totalNetBytes = [...briefNetBytes.values()].reduce((acc, n) => acc + n, 0);
            // Desktop (>=768px) loads one subtle 480w static hero atmospheric WebP plus Batch 4 author byline
            // (portrait-192.avif, 3 KB) and Phase 2 Two-Layer Audio Player assets + MP3 metadata probe (+64 KiB).
            const isDesk = mode.width >= 768;
            const totalNetCap = route.endsWith('/work/trust-verify-brief/')
              ? (isDesk ? 741376 : 659456)
              : route.endsWith('/work/airport/') && isDesk
                ? 679936
                : 638976;
            if (totalNetBytes > totalNetCap) {
              cellErrors.push(`${route} brief total same-origin transfer exceeded: ${totalNetBytes} B > ${totalNetCap} B`);
            }
            if (route === '/work/accreditapass/') {
              const b01 = await page.evaluate(() => ({
                act3Svgs: document.querySelectorAll('#act3 img[src$=".svg"]').length,
                act3Tags: document.querySelectorAll('#act3 .dl__tag').length,
                act3Note: document.querySelectorAll('#act3 .imagery-note[data-i18n="ui_ai_imagery_note"]').length,
                hasSpecimen: document.querySelectorAll('#act3 .ui-specimen img.ui-specimen__img').length,
                hasStoryDash: document.querySelectorAll('#act6 .hlr.hlr--story.hlr--3').length,
                faqItems: document.querySelectorAll('#act7 .brief-faq details.brief-faq__item').length,
                proofCells: document.querySelectorAll('.hero .proofstrip__item').length,
                hasSimNotice: document.querySelectorAll('.hero .sim-notice').length,
              }));
              if (
                b01.act3Svgs !== 0 ||
                b01.act3Tags !== 0 ||
                b01.act3Note !== 1 ||
                b01.hasSpecimen !== 1 ||
                b01.hasStoryDash !== 1 ||
                b01.faqItems !== 3 ||
                b01.proofCells !== 4 ||
                b01.hasSimNotice !== 1
              ) {
                cellErrors.push(`${route} brief 01 structure check failed: ${JSON.stringify(b01)}`);
              }
            }
            if (route === '/work/airport/') {
              const b03Check = await page.evaluate(() => {
                const act3Imgs = [...document.querySelectorAll('#act3 .dl__slide img.dl__img')];
                const act3Ok = act3Imgs.length === 5 && act3Imgs.every((img) => {
                  const src = img.getAttribute('src') || '';
                  return (
                    /assets\/img\/briefs\/airport\/b03-s[1-5]-[a-z]+-800\.webp$/.test(src) &&
                    img.getAttribute('width') === '800' &&
                    img.getAttribute('height') === '533'
                  );
                });
                const act3Tags = document.querySelectorAll('#act3 .dl__tag').length;
                const imageryNotes = document.querySelectorAll('.imagery-note[data-i18n="ui_ai_imagery_note"]').length;
                const proofCount = document.querySelectorAll('.proofstrip .proofstrip__item').length;
                const dashItems = document.querySelectorAll('#act5 .hlr--story.hlr--3 .hl__item').length;
                const faqItems = [...document.querySelectorAll('#act6 .brief-faq .brief-faq__item')];
                const faqAllClosed = faqItems.length === 3 && faqItems.every((d) => !d.hasAttribute('open'));
                const hasCmpTbl = Boolean(document.querySelector('#act6 table.cmp-tbl'));
                const cmpBtns = [...document.querySelectorAll('#act6 table.cmp-tbl .cmp-tbl__btn')];
                const cmpCells = [...document.querySelectorAll('#act6 table.cmp-tbl tbody td')];
                const isMobVw = window.innerWidth < 768;
                const cmpResponsiveOk = cmpBtns.length === 4 && (isMobVw
                  ? cmpBtns.every((b) => !b.disabled && b.getAttribute('aria-expanded') === 'false') &&
                    cmpCells.every((td) => getComputedStyle(td).display === 'none')
                  : cmpBtns.every((b) => b.disabled && !b.hasAttribute('aria-expanded')) &&
                    cmpCells.every((td) => getComputedStyle(td).display === 'table-cell'));
                const convFocal = document.querySelector('#act6 .brief-conv a.capsule-cta--focal')?.getAttribute('href') || '';
                const convSec = [...document.querySelectorAll('#act6 .brief-conv a.capsule-cta:not(.capsule-cta--focal)')]
                  .map((a) => a.getAttribute('href') || '');
                const audioCount = document.querySelectorAll('audio').length;
                const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
                return {
                  act3Ok,
                  act3Tags,
                  imageryNotes,
                  proofCount,
                  dashItems,
                  faqCount: faqItems.length,
                  faqAllClosed,
                  hasCmpTbl,
                  cmpResponsiveOk,
                  convFocalOk: convFocal.includes('services/forward-deployed-engineer/'),
                  convSecOk: convSec.some((h) => h.includes('resume/')),
                  audioCount,
                  hasMediaSrc: /media-src/i.test(csp),
                };
              });
              if (
                !b03Check.act3Ok ||
                b03Check.act3Tags !== 0 ||
                b03Check.imageryNotes !== 2 ||
                b03Check.proofCount !== 4 ||
                b03Check.dashItems !== 3 ||
                b03Check.faqCount !== 3 ||
                !b03Check.faqAllClosed ||
                !b03Check.hasCmpTbl ||
                !b03Check.cmpResponsiveOk ||
                !b03Check.convFocalOk ||
                !b03Check.convSecOk ||
                b03Check.audioCount !== 1 ||
                !b03Check.hasMediaSrc
              ) {
                cellErrors.push(`${route} Brief 03 airport checks failed: ${JSON.stringify(b03Check)}`);
              }
            }
          }

          // Standardized Page Index Chassis checks (SR-8 across all 8 index routes)
          if (
            route === '/history/' ||
            route === '/design-system/' ||
            route.startsWith('/services/') ||
            route.startsWith('/work/')
          ) {
            const idxCheck = await page.evaluate((w) => {
              const idx = document.querySelector('nav[data-idx]');
              if (!idx) return { hasIdx: false };
              const dupBars = document.querySelectorAll('.idx__line, .srv-funnel__progress').length;
              const spt = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || '0');
              const links = [...idx.querySelectorAll('.idx__list a')];
              const firstActive = links[0]?.getAttribute('aria-current') === 'true';
              const linkCheck = w >= 768 ? links.map((a) => {
                const cs = getComputedStyle(a);
                const t = a.querySelector('.idx__t');
                const tcs = t ? getComputedStyle(t) : null;
                const tr = t ? t.getBoundingClientRect() : null;
                const lh = tcs ? (parseFloat(tcs.lineHeight || '0') || parseFloat(tcs.fontSize || '12') * 1.25) : 16;
                const r = a.getBoundingClientRect();
                return {
                  rad: parseFloat(cs.borderRadius || '0'),
                  h: r.height,
                  fs: tcs ? parseFloat(tcs.fontSize || '0') : 0,
                  tt: tcs ? tcs.textTransform : '',
                  clipped: t ? t.scrollWidth > t.clientWidth + 1 : false,
                  wrapped: tr ? tr.height > lh * 1.45 : false,
                };
              }) : [];
              const list = idx.querySelector('.idx__list');
              const listOver = w >= 768 && list ? list.scrollWidth - list.clientWidth : 0;
              const field = idx.querySelector('.idx__field');
              const sel = idx.querySelector('.idx__select');
              const ir = idx.getBoundingClientRect();
              const sr = sel ? sel.getBoundingClientRect() : null;
              const scs = sel ? getComputedStyle(sel) : null;
              const mobOptsUpper = sel ? [...sel.options].every((o) => o.textContent === o.textContent.toUpperCase()) : false;
              const mobOk = w < 768 ? {
                fullBleed: Math.abs(ir.left) <= 0.5 && Math.abs(ir.width - window.innerWidth) <= 1.5,
                fieldBlock: field ? getComputedStyle(field).display === 'block' : false,
                selH: sr ? sr.height : 0,
                selLeftW: scs ? scs.borderLeftWidth : '',
                selTt: scs ? scs.textTransform : '',
                selFw: scs ? scs.fontWeight : '',
                mobOptsUpper,
              } : null;

              window.scrollTo({ top: 1400, behavior: 'instant' });
              window.dispatchEvent(new Event('scroll'));
              const stuckRect = idx.getBoundingClientRect();
              const stickyOk = stuckRect.bottom > 0 && stuckRect.top < 140;
              window.scrollTo({ top: 0, behavior: 'instant' });
              window.dispatchEvent(new Event('scroll'));

              return {
                hasIdx: true,
                dupBars,
                spt,
                firstActive,
                stickyOk,
                linkCheck,
                listOver,
                mobOk,
              };
            }, mode.width);
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));

            if (!idxCheck.hasIdx) {
              cellErrors.push(`${route} missing nav[data-idx]`);
            } else {
              if (idxCheck.dupBars !== 0) cellErrors.push(`${route} duplicate index progress bars=${idxCheck.dupBars}`);
              if (idxCheck.spt < 90 || idxCheck.spt > 185) cellErrors.push(`${route} scroll-padding-top out of range: ${idxCheck.spt}`);
              if (!idxCheck.firstActive) cellErrors.push(`${route} index item 0 not pre-lit on load`);
              if (!idxCheck.stickyOk) cellErrors.push(`${route} index failed sticky persistence at scrollY=1400`);
              if (mode.width >= 768) {
                const minFs = mode.width >= 1200 ? 11.9 : 9.8;
                const badLinks = idxCheck.linkCheck.filter((l) => l.rad !== 0 || l.h < 43.5 || l.fs < minFs || l.tt !== 'uppercase' || l.clipped || l.wrapped);
                if (badLinks.length || idxCheck.listOver > 2) cellErrors.push(`${route} >=768px SR-8 cell check failed: over=${idxCheck.listOver} ${JSON.stringify(badLinks[0])}`);
              } else {
                const m = idxCheck.mobOk;
                if (!m || !m.fullBleed || !m.fieldBlock || m.selH < 43.5 || m.selLeftW !== '3px' || m.selTt !== 'uppercase' || m.selFw !== '600' || !m.mobOptsUpper) {
                  cellErrors.push(`${route} <768px SR-8 picker check failed: ${JSON.stringify(m)}`);
                }
              }
            }
          }

          // Main landing page checks
          if (route === '/') {
            const homeCheck = await page.evaluate((w) => {
              const hero = document.querySelector('.hero');
              const aboutEl = document.getElementById('about');
              const bridgeEl = document.getElementById('bridge-positioning');
              const pauseBtn = document.querySelector('[data-hero-motion-toggle]');
              const cueEl = document.querySelector('.hero__cue');
              const auraEl = document.querySelector('.hero__aura');
              const beamsEl = document.querySelector('.hero__beams');
              const subHl = document.querySelector('.hero__sub-hl');
              const subHlCs = subHl ? getComputedStyle(subHl) : null;
              const pRect = pauseBtn ? pauseBtn.getBoundingClientRect() : null;
              const cRect = cueEl ? cueEl.getBoundingClientRect() : null;
              const pauseOverlapsCue = Boolean(
                pRect && cRect && !(pRect.right <= cRect.left || pRect.left >= cRect.right || pRect.bottom <= cRect.top || pRect.top >= cRect.bottom),
              );
              const heroAnimsRunning = document.getAnimations({ subtree: true }).filter((a) => {
                const t = a.effect && a.effect.target;
                const el = t && t.nodeType === 1 ? t : t?.parentElement;
                return a instanceof CSSAnimation && el && hero && hero.contains(el) && a.playState === 'running';
              }).length;

              let deLaCheck = null;
              if (document.documentElement.getAttribute('lang') === 'es') {
                const w1 = document.querySelector('.hero__l1 [data-i18n="hero_d1_w1"]');
                const w2 = document.querySelector('.hero__l1 [data-i18n="hero_d1_w2"]');
                const noun1 = document.querySelector('.hero__l1 .hero__w--noun');
                const adj2 = document.querySelector('.hero__l2 .hero__w--adj');
                const noun2 = document.querySelector('.hero__l2 .hero__w--noun');
                if (w1 && w2 && noun1 && adj2 && noun2) {
                  const r1 = w1.getBoundingClientRect();
                  const r2 = w2.getBoundingClientRect();
                  const rn1 = noun1.getBoundingClientRect();
                  const ra2 = adj2.getBoundingClientRect();
                  const rn2 = noun2.getBoundingClientRect();
                  deLaCheck = {
                    gap: Number((r1.top - r2.bottom).toFixed(1)),
                    laTopOk: r2.top >= rn1.top - 2,
                    deBottomOk: r1.bottom <= rn1.bottom - 1,
                    paraTopOk: ra2.top >= rn2.top - 2,
                    paraBottomOk: ra2.bottom <= rn2.bottom - 1,
                  };
                }
              }

              const smallTargets = [];
              if (w < 768) {
                document.querySelectorAll('main a, main button, footer .footer__cta, footer .footer__map-link, footer .legal__link').forEach((el) => {
                  if (getComputedStyle(el).display === 'none' || el.getClientRects().length === 0) return;
                  const r = el.getBoundingClientRect();
                  if (r.width < 43.5 || r.height < 43.5) {
                    smallTargets.push(`${el.tagName}.${el.className}:${r.width.toFixed(1)}x${r.height.toFixed(1)}`);
                  }
                });
              }
              const staticPauseButtons = document.querySelectorAll(
                '#work .work-masonry-card:not(.work-masonry-card--video) .card-pause-btn, #services .work-masonry-card--service:not(.work-masonry-card--video) .card-pause-btn, #about .secondary-card:not(.secondary-card--video) .card-pause-btn',
              ).length;
              const videoCardsMeta = [...document.querySelectorAll('[data-card-video]')].map((v) => {
                const card = v.closest('.work-masonry-card, .secondary-card');
                const btn = card ? card.querySelector('[data-card-video-toggle]') : null;
                const br = btn ? btn.getBoundingClientRect() : null;
                return {
                  src: v.dataset.videoSrc || '',
                  muted: v.muted,
                  hasBtn: Boolean(btn),
                  btnW: br ? br.width : 0,
                  btnH: br ? br.height : 0,
                };
              });
              const filterEl = document.querySelector('[data-work-filter]');
              const filterSel = document.querySelector('[data-work-filter-select]');
              const filterCount = document.querySelector('[data-work-filter-count]');
              const filterDisp = filterEl ? getComputedStyle(filterEl).display : 'none';
              const filterSelRect = filterSel ? filterSel.getBoundingClientRect() : null;
              const filterSelLeftW = filterSel ? getComputedStyle(filterSel).borderLeftWidth : '';
              const visibleWorkCards = [...document.querySelectorAll('#work [data-work-card]')].filter((c) => !c.hidden).length;

              return {
                workCount: document.querySelectorAll('#work .work-masonry-card').length,
                svcCount: document.querySelectorAll('#services .work-masonry-card--service').length,
                statusCount: document.querySelectorAll('.cta-status').length,
                capsuleCount: document.querySelectorAll('.capsule-cta').length,
                secCount: document.querySelectorAll('#about .secondary-card').length,
                workDots: document.querySelectorAll('#work .carousel-dot').length,
                srvDots: document.querySelectorAll('#services .carousel-dot').length,
                aboutDisp: aboutEl ? getComputedStyle(aboutEl).display : 'none',
                bridgeDisp: bridgeEl ? getComputedStyle(bridgeEl).display : 'none',
                smallTargets,
                heroH1Font: getComputedStyle(document.querySelector('.hero__h1')).fontFamily,
                heroSubFont: subHlCs?.fontFamily || '',
                heroSubWeight: subHlCs?.fontWeight || '',
                heroSubSize: parseFloat(subHlCs?.fontSize || '0'),
                heroSubBorderLeft: subHlCs?.borderLeftWidth || '',
                heroCtaCount: hero ? hero.querySelectorAll('.capsule-cta, .cta').length : -1,
                workH2Font: getComputedStyle(document.querySelector('#work .section__headline')).fontFamily,
                workH2Weight: getComputedStyle(document.querySelector('#work .section__headline')).fontWeight,
                cardH3Font: getComputedStyle(document.querySelector('#work .work-masonry-card__title')).fontFamily,
                cardH3Weight: getComputedStyle(document.querySelector('#work .work-masonry-card__title')).fontWeight,
                pauseW: pRect ? pRect.width : 0,
                pauseH: pRect ? pRect.height : 0,
                pausePressed: pauseBtn ? pauseBtn.getAttribute('aria-pressed') : null,
                pauseOverlapsCue,
                auraDisp: auraEl ? getComputedStyle(auraEl).display : 'none',
                beamsDisp: beamsEl ? getComputedStyle(beamsEl).display : 'none',
                nounUnderlineDisp: (() => {
                  const n = document.querySelector('.hero__l1 .hero__w--noun');
                  return n ? getComputedStyle(n, '::before').display : 'none';
                })(),
                heroAnimsRunning,
                deLaCheck,
                staticPauseButtons,
                videoCardsMeta,
                filterDisp,
                filterSelH: filterSelRect ? filterSelRect.height : 0,
                filterSelLeftW,
                filterCountText: filterCount ? filterCount.textContent.trim() : '',
                visibleWorkCards,
              };
            }, mode.width);

            if (!homeCheck.heroH1Font.includes('Archivo')) cellErrors.push(`Hero H1 left Archivo: ${homeCheck.heroH1Font}`);
            if (
              !homeCheck.heroSubFont.includes('Archivo') ||
              homeCheck.heroSubWeight !== '500' ||
              homeCheck.heroSubBorderLeft !== '3px' ||
              homeCheck.heroCtaCount !== 0 ||
              (mode.width >= 1024 && homeCheck.heroSubSize < 24)
            ) {
              cellErrors.push(`Hero HERO-3 subline check failed: ${JSON.stringify({ f: homeCheck.heroSubFont, w: homeCheck.heroSubWeight, s: homeCheck.heroSubSize, bl: homeCheck.heroSubBorderLeft, cta: homeCheck.heroCtaCount })}`);
            }
            if (!homeCheck.workH2Font.includes('Archivo') || homeCheck.workH2Weight !== '600') {
              cellErrors.push(`Main #work H2 font/weight mismatch: ${homeCheck.workH2Font} w${homeCheck.workH2Weight}`);
            }
            if (!homeCheck.cardH3Font.includes('Archivo') || homeCheck.cardH3Weight !== '600') {
              cellErrors.push(`Main #work H3 font/weight mismatch: ${homeCheck.cardH3Font} w${homeCheck.cardH3Weight}`);
            }
            if (homeCheck.workCount !== 6) cellErrors.push(`Main #work card count ${homeCheck.workCount} !== 6`);
            if (homeCheck.visibleWorkCards !== 6) cellErrors.push(`Main #work initial visible count ${homeCheck.visibleWorkCards} !== 6`);
            if (homeCheck.svcCount !== 3) cellErrors.push(`Main #services card count ${homeCheck.svcCount} !== 3`);
            if (homeCheck.statusCount < 2) cellErrors.push(`Main .cta-status count ${homeCheck.statusCount} < 2`);
            if (homeCheck.capsuleCount < 9) cellErrors.push(`Main .capsule-cta count ${homeCheck.capsuleCount} < 9`);
            if (homeCheck.staticPauseButtons !== 0) cellErrors.push(`Static cards exposed ${homeCheck.staticPauseButtons} pause-play button(s)`);
            if (homeCheck.videoCardsMeta.length !== 5) cellErrors.push(`Expected 5 video cards, got ${homeCheck.videoCardsMeta.length}`);
            for (const vm of homeCheck.videoCardsMeta) {
              if (!vm.muted) cellErrors.push(`Video ${vm.src} not muted`);
              if (!vm.hasBtn) cellErrors.push(`Video ${vm.src} missing pause-play button`);
            }
            if (homeCheck.pauseW < 43.5 || homeCheck.pauseH < 43.5) {
              cellErrors.push(`Hero pause button <44px: ${homeCheck.pauseW.toFixed(1)}x${homeCheck.pauseH.toFixed(1)}`);
            }
            if (homeCheck.pausePressed !== 'false') {
              cellErrors.push(`Hero pause button unexpected initial aria-pressed=${homeCheck.pausePressed}`);
            }
            if (homeCheck.pauseOverlapsCue) cellErrors.push('Hero pause button overlaps .hero__cue');
            if (mode.lang === 'ES') {
              const d = homeCheck.deLaCheck;
              if (!d || d.gap < 2.5 || !d.laTopOk || !d.deBottomOk || !d.paraTopOk || !d.paraBottomOk) {
                cellErrors.push(`ES vertical DE LA / PARA rail alignment invalid: ${JSON.stringify(d)}`);
              }
            }
            if (mode.width >= 768) {
              if (homeCheck.filterDisp !== 'none') cellErrors.push(`Desktop #work filter unexpectedly visible (display=${homeCheck.filterDisp})`);
              if (homeCheck.secCount !== 3) cellErrors.push(`Desktop #about card count ${homeCheck.secCount} !== 3`);
              if (homeCheck.aboutDisp === 'none') cellErrors.push('Desktop #about unexpectedly hidden');
              if (homeCheck.bridgeDisp !== 'none') cellErrors.push(`Desktop #bridge-positioning not hidden (display=${homeCheck.bridgeDisp})`);
              if (homeCheck.auraDisp === 'none' || homeCheck.beamsDisp === 'none') {
                cellErrors.push(`Desktop Hero ambient layers hidden: aura=${homeCheck.auraDisp} beams=${homeCheck.beamsDisp}`);
              }
              if (homeCheck.nounUnderlineDisp === 'none') {
                cellErrors.push('Desktop Hero noun purple underline unexpectedly hidden');
              }
              if (homeCheck.heroAnimsRunning < 4) {
                cellErrors.push(`Desktop Hero running animations ${homeCheck.heroAnimsRunning} < 4`);
              }
              for (const vm of homeCheck.videoCardsMeta) {
                if (vm.btnW < 43.5 || vm.btnH < 43.5) {
                  cellErrors.push(`Desktop video pause button <44px (${vm.src}): ${vm.btnW.toFixed(1)}x${vm.btnH.toFixed(1)}`);
                }
              }
            } else {
              if (homeCheck.filterDisp === 'none') cellErrors.push('Mobile #work filter unexpectedly hidden');
              if (homeCheck.filterSelH < 43.5 || homeCheck.filterSelLeftW !== '3px') {
                cellErrors.push(`Mobile #work filter control style check failed: h=${homeCheck.filterSelH}, bl=${homeCheck.filterSelLeftW}`);
              }
              const expCount = mode.lang === 'ES' ? '6 de 6' : '6 of 6';
              if (homeCheck.filterCountText !== expCount) {
                cellErrors.push(`Mobile #work filter count "${homeCheck.filterCountText}" !== "${expCount}"`);
              }
              if (homeCheck.aboutDisp !== 'none') cellErrors.push(`Mobile #about not hidden (display=${homeCheck.aboutDisp})`);
              if (homeCheck.bridgeDisp === 'none') cellErrors.push('Mobile #bridge-positioning unexpectedly hidden');
              if (homeCheck.auraDisp !== 'none' || homeCheck.beamsDisp !== 'none') {
                cellErrors.push(`Mobile Hero bg aura/beams not hidden: aura=${homeCheck.auraDisp} beams=${homeCheck.beamsDisp}`);
              }
              if (homeCheck.nounUnderlineDisp !== 'none') {
                cellErrors.push(`Mobile Hero noun purple underline not hidden: display=${homeCheck.nounUnderlineDisp}`);
              }
              if (homeCheck.heroAnimsRunning < 1) {
                cellErrors.push(`Mobile Hero lite shimmer animations ${homeCheck.heroAnimsRunning} < 1`);
              }
              if (homeCheck.workDots !== 6) cellErrors.push(`Mobile #work dot count ${homeCheck.workDots} !== 6`);
              if (homeCheck.srvDots !== 3) cellErrors.push(`Mobile #services dot count ${homeCheck.srvDots} !== 3`);
              if (homeCheck.smallTargets.length) cellErrors.push(`Mobile targets <44px: ${homeCheck.smallTargets.join(', ')}`);
            }

            if (isPrimaryMobile) {
              for (const [val, expCards] of [['completed', 4], ['coming-soon', 2], ['all', 6]]) {
                await page.selectOption('[data-work-filter-select]', val);
                const fState = await page.evaluate(() => {
                  const cards = [...document.querySelectorAll('#work [data-work-card]')].filter((c) => !c.hidden).length;
                  const dots = [...document.querySelectorAll('#work .work-dots .carousel-dot')].filter((d) => !d.hidden).length;
                  const count = document.querySelector('[data-work-filter-count]')?.textContent?.trim() || '';
                  return { cards, dots, count };
                });
                if (fState.cards !== expCards || fState.dots !== expCards || !fState.count.startsWith(`${expCards} `)) {
                  cellErrors.push(`Mobile #work filter "${val}" failed: ${JSON.stringify(fState)}`);
                }
              }
            }

            if (isPrimaryDesktop || isPrimaryMobile) {
              await page.click('[data-hero-motion-toggle]');
              const pausedCheck = await page.evaluate(() => {
                const hero = document.querySelector('.hero');
                const btn = document.querySelector('[data-hero-motion-toggle]');
                const anims = document.getAnimations({ subtree: true }).filter((a) => {
                  const t = a.effect && a.effect.target;
                  const el = t && t.nodeType === 1 ? t : t?.parentElement;
                  return a instanceof CSSAnimation && el && hero && hero.contains(el) && a.playState === 'running';
                }).length;
                return {
                  pressed: btn?.getAttribute('aria-pressed') || null,
                  attr: document.documentElement.getAttribute('data-hero-paused'),
                  anims,
                };
              });
              if (pausedCheck.pressed !== 'true' || pausedCheck.attr !== 'true' || pausedCheck.anims !== 0) {
                cellErrors.push(`Hero pause click failed to freeze motion: ${JSON.stringify(pausedCheck)}`);
              }
              await page.click('[data-hero-motion-toggle]');
              await page.mouse.move(0, 0);
            }
          }

          if (cellErrors.length) {
            const slug = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '_');
            if (screenshots === 'failures' || screenshots === 'all') {
              await page.screenshot({ path: path.join(outDir, `fail-${slug}-${mode.name}.png`), fullPage: false });
            }
            failures.push(`${route} [${mode.name}]: ${cellErrors.join(' | ')}`);
          } else if (screenshots === 'all') {
            const slug = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '_');
            await page.screenshot({ path: path.join(outDir, `${slug}-${mode.name}.png`), fullPage: false });
            if (SERVICE_TRACKS[route]) {
              await page.screenshot({ path: path.join(outDir, `${slug}-${mode.name}-full.png`), fullPage: true });
            }
          }

          results.push({ route, mode: mode.name, ok: cellErrors.length === 0, errors: cellErrors });
          isClosing = true;
          await page.close();
        });
      }
    }

    // 1. Direct root /favicon.ico + universal vector favicon + OG card verification (runs inside unified pool)
    tasks.push(async () => {
      const icoRes = await fetch(`${baseUrl}/favicon.ico`);
      const icoBuf = Buffer.from(await icoRes.arrayBuffer());
      if (icoRes.status !== 200 || icoBuf.length < 100) {
        failures.push(`favicon.ico: expected 200 >=100B, got ${icoRes.status} (${icoBuf.length}B)`);
      }

      const favCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const favPage = await favCtx.newPage();
      await favPage.goto(`${baseUrl}/`, { waitUntil: 'load' });
      const iconCheck = await favPage.evaluate(async () => {
        const links = [...document.querySelectorAll('link[rel="icon"]')];
        if (links.length !== 1) return { ok: false, reason: `expected 1 link[rel="icon"], found ${links.length}` };
        const href = links[0].href;
        if (!href.includes('assets/img/ai-lab-favicon.svg')) return { ok: false, reason: `unexpected href ${href}` };
        const r = await fetch(href);
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = href; });
        return { ok: r.status === 200 && img.naturalWidth === 64, status: r.status, w: img.naturalWidth, href };
      });
      if (!iconCheck.ok) {
        failures.push(`favicon svg: ${JSON.stringify(iconCheck)}`);
      }

      for (const [ogRoute, ogFile] of Object.entries(EXPECTED_OG_CARDS)) {
        if (ogRoute !== '/') {
          await favPage.goto(`${baseUrl}${ogRoute}`, { waitUntil: 'load' });
        }
        const ogMeta = await favPage.evaluate(() => {
          const getProp = (p) => document.querySelector(`meta[property="${p}"]`)?.getAttribute('content') || '';
          const getName = (n) => document.querySelector(`meta[name="${n}"]`)?.getAttribute('content') || '';
          return {
            ogType: getProp('og:type'),
            siteName: getProp('og:site_name'),
            image: getProp('og:image'),
            imageType: getProp('og:image:type'),
            imageWidth: getProp('og:image:width'),
            imageHeight: getProp('og:image:height'),
            imageAlt: getProp('og:image:alt'),
            twitterCard: getName('twitter:card'),
            twitterTitle: getName('twitter:title'),
            twitterDesc: getName('twitter:description'),
            twitterImage: getName('twitter:image'),
            twitterAlt: getName('twitter:image:alt'),
          };
        });
        const expectedOgUrl = `https://jdsaire.com/assets/img/og/${ogFile}?v=2`;
        if (
          ogMeta.ogType !== 'website' ||
          ogMeta.siteName !== 'JD·SAIRE AI Lab' ||
          ogMeta.image !== expectedOgUrl ||
          ogMeta.imageType !== 'image/png' ||
          ogMeta.imageWidth !== '1200' ||
          ogMeta.imageHeight !== '630' ||
          !ogMeta.imageAlt ||
          ogMeta.twitterCard !== 'summary_large_image' ||
          !ogMeta.twitterTitle ||
          !ogMeta.twitterDesc ||
          ogMeta.twitterImage !== expectedOgUrl ||
          ogMeta.twitterAlt !== ogMeta.imageAlt
        ) {
          failures.push(`${ogRoute} og/twitter meta mismatch: ${JSON.stringify(ogMeta)}`);
        }
        const ogRes = await fetch(`${baseUrl}/assets/img/og/${ogFile}`);
        const ogBuf = Buffer.from(await ogRes.arrayBuffer());
        const isPng = ogBuf.length >= 24 && ogBuf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
        const pngW = isPng ? ogBuf.readUInt32BE(16) : 0;
        const pngH = isPng ? ogBuf.readUInt32BE(20) : 0;
        if (ogRes.status !== 200 || !isPng || pngW !== 1200 || pngH !== 630 || ogBuf.length > 184320) {
          failures.push(
            `${ogRoute} ${ogFile} invalid: status=${ogRes.status}, png=${isPng}, dims=${pngW}x${pngH}, bytes=${ogBuf.length} (max 184320)`,
          );
        }
      }
      const staleAboutOgRes = await fetch(`${baseUrl}/assets/img/og/og-02-about.png`);
      if (staleAboutOgRes.status !== 404) {
        failures.push(`stale og-02-about.png still reachable: status=${staleAboutOgRes.status}`);
      }
      await favCtx.close();
    });

    if (!fast) {
      // 3. Contact & Feedback #successModal visual + animated SVG verification
      for (const modalRoute of ['/contact/', '/feedback/']) {
        if (!activeRoutes.includes(modalRoute)) continue;
        tasks.push(async () => {
          const slug = modalRoute.replace(/\//g, '');
          const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          await ctx.addInitScript(() => {
            if (window !== window.top) return;
            localStorage.setItem('jds-lang', 'EN');
            localStorage.removeItem('jds-theme');
            window.__i18nReady = false;
            document.addEventListener('i18n:changed', () => { window.__i18nReady = true; });
          });
          const page = await ctx.newPage();
          await gotoReady(page, `${baseUrl}/en${modalRoute}`, { lang: 'EN' }, failures);

          const idleSparkAnims = await page.evaluate(() =>
            [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
              .reduce((n, el) => n + el.getAnimations().length, 0),
          );
          if (idleSparkAnims !== 0) {
            failures.push(`${modalRoute} modal animated while closed (${idleSparkAnims} anims)`);
          }

          await page.evaluate(() => {
            const m = document.getElementById('successModal');
            m.classList.add('is-active');
            m.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
          });
          await page.waitForFunction(
            () => [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
              .reduce((n, el) => n + el.getAnimations().length, 0) >= 3,
            { timeout: 1500 },
          ).catch(() => {});

          const darkState = await page.evaluate(() => {
            const mark = document.querySelector('#successModal svg.modal-mark');
            const rect = mark ? mark.getBoundingClientRect() : { width: 0, height: 0 };
            const winBg = getComputedStyle(document.querySelector('#successModal .modal-window')).backgroundColor;
            const sparkAnims = [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
              .reduce((n, el) => n + el.getAnimations().length, 0);
            return { winBg, w: rect.width, h: rect.height, sparkAnims };
          });
          const darkFailed = darkState.w < 48 || darkState.h < 48 || darkState.sparkAnims < 3;
          if (darkFailed) {
            failures.push(`${modalRoute} modal dark-mode mark check failed: ${JSON.stringify(darkState)}`);
          }
          if (screenshots === 'modals' || screenshots === 'all' || (darkFailed && screenshots === 'failures')) {
            await page.screenshot({ path: path.join(outDir, `${slug}-modal-dark.png`) });
          }

          await page.evaluate(() => document.getElementById('themeLight').click());
          await page.waitForFunction(
            () => document.documentElement.getAttribute('data-theme') === 'light' &&
              [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
                .reduce((n, el) => n + el.getAnimations().length, 0) >= 3,
            { timeout: 1500 },
          ).catch(() => {});

          const lightState = await page.evaluate(() => {
            const mark = document.querySelector('#successModal svg.modal-mark');
            const rect = mark ? mark.getBoundingClientRect() : { width: 0, height: 0 };
            const winBg = getComputedStyle(document.querySelector('#successModal .modal-window')).backgroundColor;
            const sparkAnims = [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
              .reduce((n, el) => n + el.getAnimations().length, 0);
            return {
              themeAttr: document.documentElement.getAttribute('data-theme'),
              winBg,
              w: rect.width,
              h: rect.height,
              sparkAnims,
            };
          });
          const lightFailed = lightState.themeAttr !== 'light' || lightState.w < 48 || lightState.sparkAnims < 3;
          if (lightFailed) {
            failures.push(`${modalRoute} modal light-mode mark check failed: ${JSON.stringify(lightState)}`);
          }
          if (screenshots === 'modals' || screenshots === 'all' || (lightFailed && screenshots === 'failures')) {
            await page.screenshot({ path: path.join(outDir, `${slug}-modal-light.png`) });
          }

          await page.evaluate(() => document.getElementById('modalCloseBtn').click());
          await page.waitForFunction(
            () => !document.getElementById('successModal').classList.contains('is-active') &&
              [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
                .reduce((n, el) => n + el.getAnimations().length, 0) === 0,
            { timeout: 1500 },
          ).catch(() => {});
          const closedState = await page.evaluate(() => ({
            active: document.getElementById('successModal').classList.contains('is-active'),
            sparkAnims: [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
              .reduce((n, el) => n + el.getAnimations().length, 0),
          }));
          if (closedState.active || closedState.sparkAnims !== 0) {
            failures.push(`${modalRoute} modal failed close check: ${JSON.stringify(closedState)}`);
          }
          await ctx.close();
        });
      }

      // 4. Contact ?service= URL query pre-selection (#99)
      if (activeRoutes.includes('/contact/')) {
        tasks.push(async () => {
          const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          await Promise.all(
            [['fde', 'fde'], ['educator', 'educator'], ['web-architect', 'other']].map(async ([svc, expected]) => {
              const p = await ctx.newPage();
              await p.goto(`${baseUrl}/contact/?service=${svc}`, { waitUntil: 'load' });
              const selected = await p.evaluate(() => document.getElementById('engagementType')?.value || '');
              if (selected !== expected) {
                failures.push(`/contact/?service=${svc} pre-select mismatch: got "${selected}", expected "${expected}"`);
              }
              await p.close();
            }),
          );
          await ctx.close();
        });
      }

      // 5 & 6. Reduced-motion check and Hero focal CTA-D click-through on Services routes
      for (const [srvRoute, srvCfg] of Object.entries(SERVICE_TRACKS)) {
        if (!activeRoutes.includes(srvRoute)) continue;
        tasks.push(async () => {
          const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
          const rmPage = await rmCtx.newPage();
          await rmPage.goto(`${baseUrl}${srvRoute}`, { waitUntil: 'load' });
          await rmPage.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const rmAnims = await rmPage.evaluate(() =>
            document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === 'running').length,
          );
          if (rmAnims !== 0) {
            failures.push(`${srvCfg.tag} prefers-reduced-motion running CSSAnimation count ${rmAnims} !== 0`);
          }
          await rmCtx.close();
        });

        tasks.push(async () => {
          const navCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          const navPage = await navCtx.newPage();
          await navPage.goto(`${baseUrl}${srvRoute}`, { waitUntil: 'load' });
          await Promise.all([
            navPage.waitForURL(`**/contact/?service=${srvCfg.serviceSlug}`, { timeout: 5000 }),
            navPage.click(`#${srvCfg.prefix}-hero a.capsule-cta--focal`),
          ]);
          await navPage.waitForLoadState('load');
          const selected = await navPage.evaluate(() => document.getElementById('engagementType')?.value || '');
          if (selected !== srvCfg.serviceSlug) {
            failures.push(`${srvCfg.tag} hero CTA click-through #engagementType mismatch: "${selected}"`);
          }
          await navCtx.close();
        });
      }

      // 7. sitemap.xml 24-URL reciprocal hreflang validation
      tasks.push(async () => {
        const smRes = await fetch(`${baseUrl}/sitemap.xml`);
        if (smRes.status !== 200) {
          failures.push(`sitemap.xml HTTP ${smRes.status} !== 200`);
          return;
        }
        const xml = await smRes.text();
        if (!xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
          failures.push('sitemap.xml missing xmlns:xhtml namespace');
        }
        const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
        const expectedLocs = new Set(
          PAGES.flatMap((r) => [`https://jdsaire.com${r}`, `https://jdsaire.com${r === '/' ? '/en/' : `/en${r}`}`]),
        );
        const foundLocs = [];
        for (const blk of blocks) {
          const loc = /<loc>([^<]+)<\/loc>/.exec(blk)?.[1]?.trim() || '';
          foundLocs.push(loc);
          const esSuffix = loc.replace('https://jdsaire.com', '').replace(/^\/en(?=\/)/, '') || '/';
          const expEs = `https://jdsaire.com${esSuffix}`;
          const expEn = `https://jdsaire.com${esSuffix === '/' ? '/en/' : `/en${esSuffix}`}`;
          const links = Object.fromEntries(
            [...blk.matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/>/g)].map((m) => [m[1], m[2]]),
          );
          if (links.es !== expEs || links.en !== expEn || links['x-default'] !== expEn) {
            failures.push(`sitemap.xml reciprocal hreflang mismatch for ${loc}: ${JSON.stringify(links)}`);
          }
        }
        if (blocks.length !== 24 || new Set(foundLocs).size !== 24 || [...expectedLocs].some((u) => !foundLocs.includes(u))) {
          failures.push(`sitemap.xml URL set mismatch: count=${blocks.length}`);
        }
      });

      // 8. Desktop & mobile <a href> language switcher click-through preserving query + hash
      if (activeRoutes.includes('/contact/')) {
        tasks.push(async () => {
          const swCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          await swCtx.addInitScript(() => {
            if (window !== window.top) return;
            window.__i18nReady = false;
            document.addEventListener('i18n:changed', () => { window.__i18nReady = true; });
          });
          const swPage = await swCtx.newPage();
          await gotoReady(swPage, `${baseUrl}/contact/?service=fde#contactForm`, { lang: 'ES' }, failures);
          const prepLangTrigger = async () => {
            await swPage.evaluate(() => {
              document.getElementById('langTrigger')?.focus();
              window.scrollTo({ top: 0, behavior: 'instant' });
            });
            await swPage.waitForFunction(() => {
              const el = document.getElementById('langTrigger');
              const nav = document.getElementById('navbar');
              if (!el || !nav || nav.classList.contains('nav--hidden')) return false;
              const r = el.getBoundingClientRect();
              return r.top >= 0 && r.bottom <= window.innerHeight;
            }, { timeout: 5000 });
          };
          await prepLangTrigger();
          await swPage.click('#langTrigger');
          await swPage.locator('#langPanel').waitFor({ state: 'visible' });
          await Promise.all([
            swPage.waitForURL('**/en/contact/?service=fde#contactForm', { timeout: 5000 }),
            swPage.click('#langPanel a.nav__lang-option[data-lang="EN"]'),
          ]);
          await swPage.waitForFunction(
            () => window.__i18nReady === true && document.documentElement.getAttribute('lang') === 'en',
            { timeout: 5000 },
          );
          const enState = await swPage.evaluate(() => ({
            lang: document.documentElement.getAttribute('lang'),
            dataLang: document.documentElement.getAttribute('data-lang'),
            service: document.getElementById('engagementType')?.value || '',
            hash: location.hash,
            stored: localStorage.getItem('jds-lang'),
          }));
          if (
            enState.lang !== 'en' ||
            enState.dataLang !== 'EN' ||
            enState.service !== 'fde' ||
            enState.hash !== '#contactForm' ||
            enState.stored !== 'EN'
          ) {
            failures.push(`desktop switcher ES->EN mismatch: ${JSON.stringify(enState)}`);
          }

          await prepLangTrigger();
          await swPage.click('#langTrigger');
          await swPage.locator('#langPanel').waitFor({ state: 'visible' });
          await Promise.all([
            swPage.waitForURL((u) => u.pathname === '/contact/' && u.search === '?service=fde' && u.hash === '#contactForm', { timeout: 5000 }),
            swPage.click('#langPanel a.nav__lang-option[data-lang="ES"]'),
          ]);
          await swPage.waitForFunction(
            () => window.__i18nReady === true && document.documentElement.getAttribute('lang') === 'es',
            { timeout: 5000 },
          );
          const esState = await swPage.evaluate(() => ({
            lang: document.documentElement.getAttribute('lang'),
            dataLang: document.documentElement.getAttribute('data-lang'),
            service: document.getElementById('engagementType')?.value || '',
            hash: location.hash,
            stored: localStorage.getItem('jds-lang'),
          }));
          if (
            esState.lang !== 'es' ||
            esState.dataLang !== 'ES' ||
            esState.service !== 'fde' ||
            esState.hash !== '#contactForm' ||
            esState.stored !== 'ES'
          ) {
            failures.push(`desktop switcher EN->ES mismatch: ${JSON.stringify(esState)}`);
          }
          await swCtx.close();
        });
      }

      if (activeRoutes.includes('/work/accreditapass/')) {
        tasks.push(async () => {
          const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
          await mobCtx.addInitScript(() => {
            if (window !== window.top) return;
            window.__i18nReady = false;
            document.addEventListener('i18n:changed', () => { window.__i18nReady = true; });
          });
          const mobPage = await mobCtx.newPage();
          await gotoReady(mobPage, `${baseUrl}/work/accreditapass/`, { lang: 'ES' }, failures);
          await mobPage.click('#hamburger');
          await mobPage.waitForSelector('#navOverlay.nav__overlay--open');
          await mobPage.click('#overlayLangTrigger');
          await mobPage.locator('#overlayLang').waitFor({ state: 'visible' });
          await Promise.all([
            mobPage.waitForURL('**/en/work/accreditapass/', { timeout: 5000 }),
            mobPage.click('#overlayLang a.nav__overlay-lang-option[data-lang="EN"]'),
          ]);
          await mobPage.waitForFunction(
            () => window.__i18nReady === true && document.documentElement.getAttribute('lang') === 'en',
            { timeout: 5000 },
          );
          const mobState = await mobPage.evaluate(() => ({
            lang: document.documentElement.getAttribute('lang'),
            dataLang: document.documentElement.getAttribute('data-lang'),
            stored: localStorage.getItem('jds-lang'),
            rtVisible: getComputedStyle(document.querySelector('.read__n .rt--en.rt--m')).display,
          }));
          if (
            mobState.lang !== 'en' ||
            mobState.dataLang !== 'EN' ||
            mobState.stored !== 'EN' ||
            mobState.rtVisible !== 'inline'
          ) {
            failures.push(`mobile switcher ES->EN mismatch: ${JSON.stringify(mobState)}`);
          }
          await mobCtx.close();
        });
      }

      // 9. /es/ legacy redirect stub preserving query string and hash
      if (activeRoutes.includes('/contact/')) {
        tasks.push(async () => {
          const redirCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          const redirPage = await redirCtx.newPage();
          const redirErrs = [];
          redirPage.on('console', (msg) => {
            if (msg.type() === 'error' || msg.type() === 'warning') redirErrs.push(`console.${msg.type()}: ${msg.text()}`);
          });
          redirPage.on('pageerror', (err) => redirErrs.push(`pageerror: ${err.message}`));
          redirPage.on('response', (res) => {
            if (res.status() >= 400) redirErrs.push(`HTTP ${res.status()}: ${res.url()}`);
          });
          await Promise.all([
            redirPage.waitForURL(
              (u) => u.pathname === '/contact/' && u.search === '?service=fde' && u.hash === '#contactForm',
              { timeout: 5000 },
            ),
            redirPage.goto(`${baseUrl}/es/contact/?service=fde#contactForm`, { waitUntil: 'domcontentloaded' }).catch(() => null),
          ]);
          await redirPage.waitForLoadState('load');
          await redirPage.waitForFunction(
            () => document.documentElement.getAttribute('lang') === 'es' &&
              (document.getElementById('engagementType')?.value || '') === 'fde',
            { timeout: 5000 },
          );
          const redirState = await redirPage.evaluate(() => ({
            lang: document.documentElement.getAttribute('lang'),
            dataLang: document.documentElement.getAttribute('data-lang'),
            service: document.getElementById('engagementType')?.value || '',
            hash: location.hash,
          }));
          if (redirErrs.length) {
            failures.push(`/es/ redirect runtime errors: ${redirErrs.join('; ')}`);
          }
          if (
            redirState.lang !== 'es' ||
            redirState.dataLang !== 'ES' ||
            redirState.service !== 'fde' ||
            redirState.hash !== '#contactForm'
          ) {
            failures.push(`/es/ redirect mismatch: ${JSON.stringify(redirState)}`);
          }
          await redirCtx.close();
        });
      }

      // 10. assets/version.json post-deploy cache auto-sync (single reload, zero loop)
      if (activeRoutes.includes('/')) {
        tasks.push(async () => {
          const syncCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
          let docNavCount = 0;
          await syncCtx.route('**/assets/version.json*', async (routeReq) => {
            await routeReq.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({ version: 'v9.9.9' }),
            });
          });
          const syncPage = await syncCtx.newPage();
          syncPage.on('framenavigated', (frame) => {
            if (frame === syncPage.mainFrame()) docNavCount += 1;
          });
          const syncErrs = [];
          syncPage.on('console', (msg) => {
            if (msg.type() === 'error' || msg.type() === 'warning') syncErrs.push(`console.${msg.type()}: ${msg.text()}`);
          });
          syncPage.on('pageerror', (err) => syncErrs.push(`pageerror: ${err.message}`));
          syncPage.on('response', (res) => {
            if (res.status() >= 400) syncErrs.push(`HTTP ${res.status()}: ${res.url()}`);
          });
          await syncPage.goto(`${baseUrl}/`, { waitUntil: 'load' });
          await new Promise((resolve, reject) => {
            if (docNavCount >= 2) { resolve(); return; }
            const timer = setTimeout(() => reject(new Error('version sync reload timeout')), 5000);
            const onNav = (frame) => {
              if (frame === syncPage.mainFrame() && docNavCount >= 2) {
                clearTimeout(timer);
                syncPage.off('framenavigated', onNav);
                resolve();
              }
            };
            syncPage.on('framenavigated', onNav);
          });
          await syncPage.waitForLoadState('load');
          await syncPage.waitForTimeout(700);
          const guardVal = await syncPage.evaluate(() => sessionStorage.getItem('jds-ver-sync:/'));
          if (syncErrs.length) {
            failures.push(`version sync runtime errors: ${syncErrs.join('; ')}`);
          }
          if (guardVal !== 'v9.9.9' || docNavCount !== 2) {
            failures.push(`version sync reload mismatch: navCount=${docNavCount} (expected 2), guard=${guardVal}`);
          }
          await syncCtx.close();
        });
      }
    }

    await runPool(tasks, concurrency, (task) => task());
    await Promise.all([...modeContexts.values()].map((ctx) => ctx.close()));
  } finally {
    await browser.close();
    server.close();
  }

  const modeOrder = new Map(MATRIX_MODES.map((m, i) => [m.name, i]));
  const routeOrder = new Map(PAGES.map((r, i) => [r, i]));
  results.sort((a, b) =>
    (modeOrder.get(a.mode) ?? 0) - (modeOrder.get(b.mode) ?? 0) ||
    (routeOrder.get(a.route) ?? 0) - (routeOrder.get(b.route) ?? 0),
  );

  const durationMs = Date.now() - startedAt;
  const summary = {
    cells: results.length,
    passed: results.filter((r) => r.ok).length,
    failures: failures.length,
    durationMs,
    details: failures,
  };
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  process.exit(failures.length ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
