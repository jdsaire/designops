#!/usr/bin/env node
/**
 * tools/regress.mjs — Headless Chromium 40-cell matrix and surface verifier.
 * Zero root dependencies: resolves playwright-core / playwright from NODE_PATH
 * or /tmp/{pw-ci,pw-local}/node_modules. Standard Node 22 built-ins otherwise.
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

function parseArgs(argv) {
  let outDir = '/tmp/regress-out';
  let screenshots = 'modals';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--screenshots' && argv[i + 1]) {
      screenshots = argv[i + 1];
      i += 1;
    }
  }
  return { outDir, screenshots };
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
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const PAGES = [
  '/',
  '/about/',
  '/resume/',
  '/contact/',
  '/feedback/',
  '/design-system/',
  '/work/accreditapass/',
  '/work/trust-verify-brief/',
  '/work/airport/',
  '/work/portfolio-evolution/',
];

const MATRIX_MODES = [
  { name: 'desktop-es-dark', width: 1440, height: 900, lang: 'ES', theme: 'dark' },
  { name: 'desktop-en-light', width: 1440, height: 900, lang: 'EN', theme: 'light' },
  { name: 'mobile-es-dark', width: 390, height: 844, lang: 'ES', theme: 'dark' },
  { name: 'mobile-en-light', width: 390, height: 844, lang: 'EN', theme: 'light' },
];

const RETIRED_RE = /(?:switch\.css|\/logos\/jdigital|jdigital-logo-mini2\.svg|jd-monogram-(?:dark|light)\.svg)/i;

const EXPECTED_MAIN_HEAD = {
  EN: {
    title: 'Juan Diego Saire · AI Lab | From Brand to Code',
    desc: 'AI Product & Experience Engineer in Lima. From brand to code: reliable web, app, and applied AI builds directed through specs, gates and tests.',
  },
  ES: {
    title: 'Juan Diego Saire · AI Lab | De la Marca al Código',
    desc: 'AI Product & Experience Engineer en Lima. De la marca al código: webs, apps y soluciones de IA aplicada confiables, dirigidas con specs y pruebas.',
  },
};

async function main() {
  const { outDir, screenshots } = parseArgs(process.argv.slice(2));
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
    // 1. Direct root /favicon.ico + universal vector favicon check
    const icoRes = await fetch(`${baseUrl}/favicon.ico`);
    const icoBuf = Buffer.from(await icoRes.arrayBuffer());
    if (icoRes.status !== 200 || icoBuf.length < 100) {
      failures.push(`favicon.ico: expected 200 >=100B, got ${icoRes.status} (${icoBuf.length}B)`);
    }

    const favCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const favPage = await favCtx.newPage();
    await favPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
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

    // 1b. Main Open Graph & Twitter card verification (WhatsApp <180 KB budget)
    const ogMeta = await favPage.evaluate(() => {
      const getProp = (p) => document.querySelector(`meta[property="${p}"]`)?.getAttribute('content') || '';
      const getName = (n) => document.querySelector(`meta[name="${n}"]`)?.getAttribute('content') || '';
      return {
        siteName: getProp('og:site_name'),
        image: getProp('og:image'),
        imageType: getProp('og:image:type'),
        imageWidth: getProp('og:image:width'),
        imageHeight: getProp('og:image:height'),
        imageAlt: getProp('og:image:alt'),
        twitterCard: getName('twitter:card'),
        twitterImage: getName('twitter:image'),
        twitterAlt: getName('twitter:image:alt'),
      };
    });
    const expectedOgUrl = 'https://jdsaire.com/assets/img/og/og-01-main.png?v=2';
    if (
      ogMeta.siteName !== 'JD·SAIRE AI Lab' ||
      ogMeta.image !== expectedOgUrl ||
      ogMeta.imageType !== 'image/png' ||
      ogMeta.imageWidth !== '1200' ||
      ogMeta.imageHeight !== '630' ||
      !ogMeta.imageAlt ||
      ogMeta.twitterCard !== 'summary_large_image' ||
      ogMeta.twitterImage !== expectedOgUrl ||
      ogMeta.twitterAlt !== ogMeta.imageAlt
    ) {
      failures.push(`main og/twitter meta mismatch: ${JSON.stringify(ogMeta)}`);
    }
    const ogRes = await fetch(`${baseUrl}/assets/img/og/og-01-main.png`);
    const ogBuf = Buffer.from(await ogRes.arrayBuffer());
    const isPng = ogBuf.length >= 24 && ogBuf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const pngW = isPng ? ogBuf.readUInt32BE(16) : 0;
    const pngH = isPng ? ogBuf.readUInt32BE(20) : 0;
    if (ogRes.status !== 200 || !isPng || pngW !== 1200 || pngH !== 630 || ogBuf.length > 184320) {
      failures.push(
        `main og-01-main.png invalid: status=${ogRes.status}, png=${isPng}, dims=${pngW}x${pngH}, bytes=${ogBuf.length} (max 184320)`,
      );
    }
    await favCtx.close();

    // 2. Full 40-cell matrix
    for (const mode of MATRIX_MODES) {
      const ctx = await browser.newContext({ viewport: { width: mode.width, height: mode.height } });
      await ctx.addInitScript(({ lang, theme }) => {
        if (window !== window.top) return;
        try {
          localStorage.setItem('jds-lang', lang);
          if (theme === 'light') localStorage.setItem('jds-theme', 'light');
          else localStorage.removeItem('jds-theme');
        } catch {}
      }, { lang: mode.lang, theme: mode.theme });

      for (const route of PAGES) {
        const page = await ctx.newPage();
        const cellErrors = [];
        const requestedUrls = [];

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
          requestedUrls.push(req.url());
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
          const u = req.url();
          if (!u.includes('cloudflareinsights.com')) {
            cellErrors.push(`requestfailed: ${u} (${req.failure()?.errorText || 'unknown'})`);
          }
        });

        await page.addInitScript(() => {
          if (window !== window.top) return;
          window.__cspViolations = [];
          document.addEventListener('securitypolicyviolation', (e) => {
            window.__cspViolations.push(`${e.violatedDirective}: ${e.blockedURI}`);
          });
        });

        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
        const expLang = mode.lang === 'ES' ? 'es' : 'en';
        await page.waitForFunction(
          (l) => document.documentElement.getAttribute('lang') === l,
          expLang,
          { timeout: 5000 },
        ).catch(() => cellErrors.push(`lang mismatch (expected ${expLang})`));
        await page.evaluate(() => document.fonts.ready);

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
          const metaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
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
            title: document.title,
            metaDesc,
          };
        }, mode);

        if (metrics.csp.length) cellErrors.push(`CSP violations: ${metrics.csp.join('; ')}`);
        if (metrics.overflow > 1) cellErrors.push(`horizontal overflow: ${metrics.overflow}px`);
        if (metrics.navVersionCount > 0) cellErrors.push(`unexpected .nav__version elements: ${metrics.navVersionCount}`);
        if (metrics.footerVer !== 'v1.5.3') cellErrors.push(`footer .footer__version mismatch: "${metrics.footerVer}"`);
        if (metrics.navMarkW < 20 || metrics.navMarkH < 20) cellErrors.push(`nav__mark size invalid: ${metrics.navMarkW}x${metrics.navMarkH}`);
        if (metrics.wordmarkH > 28) cellErrors.push(`nav__wordmark wrapped (height=${metrics.wordmarkH}px)`);
        if (metrics.subText !== 'AI Lab') cellErrors.push(`wordmark sub mismatch: "${metrics.subText}"`);
        if (metrics.dupIds > 0) cellErrors.push(`duplicate DOM IDs: ${metrics.dupIds}`);
        if (!metrics.themeOk) cellErrors.push(`theme attribute mismatch for ${mode.theme}`);
        if (metrics.navStateCount > 0) cellErrors.push(`stale data-nav-state attributes: ${metrics.navStateCount}`);

        if (route === '/') {
          const expHead = EXPECTED_MAIN_HEAD[mode.lang];
          if (metrics.title !== expHead.title) {
            cellErrors.push(`title mismatch (${mode.lang}): "${metrics.title}"`);
          }
          if (metrics.metaDesc !== expHead.desc) {
            cellErrors.push(`meta description mismatch (${mode.lang}): "${metrics.metaDesc}"`);
          }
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
            about: document.querySelector('.nav__overlay-link[data-nav-page="about/"]')?.getAttribute('aria-current'),
            resume: document.querySelector('.nav__overlay-link[data-nav-page="resume/"]')?.getAttribute('aria-current'),
          }));
          if (resumeCurrent.about !== null || resumeCurrent.resume !== 'page') {
            cellErrors.push(`resume overlay aria-current mismatch: ${JSON.stringify(resumeCurrent)}`);
          }
        }
        if (route === '/') {
          const card4Label = await page.evaluate(() =>
            document.querySelectorAll('.work-card')[3]?.getAttribute('aria-label') || '',
          );
          if (card4Label !== 'Access the Portfolio Evolution brief') {
            cellErrors.push(`unexpected card 4 aria-label: ${card4Label}`);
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
        }

        results.push({ route, mode: mode.name, ok: cellErrors.length === 0, errors: cellErrors });
        await page.close();
      }
      await ctx.close();
    }

    // 3. Contact & Feedback #successModal visual + animated SVG verification
    for (const modalRoute of ['/contact/', '/feedback/']) {
      const slug = modalRoute.replace(/\//g, '');
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(() => {
        if (window !== window.top) return;
        localStorage.setItem('jds-lang', 'EN');
        localStorage.removeItem('jds-theme');
      });
      const page = await ctx.newPage();
      await page.goto(`${baseUrl}${modalRoute}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      // Verify idle state before opening (0 running spark animations)
      const idleSparkAnims = await page.evaluate(() =>
        [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
          .reduce((n, el) => n + el.getAnimations().length, 0),
      );
      if (idleSparkAnims !== 0) {
        failures.push(`${modalRoute} modal animated while closed (${idleSparkAnims} anims)`);
      }

      // Open #successModal in Site dark mode (white modal card)
      await page.evaluate(() => {
        const m = document.getElementById('successModal');
        m.classList.add('is-active');
        m.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
      });
      await page.waitForTimeout(450);

      const darkState = await page.evaluate(() => {
        const mark = document.querySelector('#successModal svg.modal-mark');
        const rect = mark ? mark.getBoundingClientRect() : { width: 0, height: 0 };
        const winBg = getComputedStyle(document.querySelector('#successModal .modal-window')).backgroundColor;
        const sparkAnims = [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
          .reduce((n, el) => n + el.getAnimations().length, 0);
        return { winBg, w: rect.width, h: rect.height, sparkAnims };
      });
      if (darkState.w < 48 || darkState.h < 48 || darkState.sparkAnims < 3) {
        failures.push(`${modalRoute} modal dark-mode mark check failed: ${JSON.stringify(darkState)}`);
      }
      await page.screenshot({ path: path.join(outDir, `${slug}-modal-dark.png`) });

      // Live toggle to Site light mode while modal is open (#0A0A0A modal card)
      await page.evaluate(() => document.getElementById('themeLight').click());
      await page.waitForTimeout(350);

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
      if (lightState.themeAttr !== 'light' || lightState.w < 48 || lightState.sparkAnims < 3) {
        failures.push(`${modalRoute} modal light-mode mark check failed: ${JSON.stringify(lightState)}`);
      }
      await page.screenshot({ path: path.join(outDir, `${slug}-modal-light.png`) });

      // Verify animations stop when closed
      await page.evaluate(() => document.getElementById('modalCloseBtn').click());
      await page.waitForTimeout(350);
      const closedState = await page.evaluate(() => ({
        active: document.getElementById('successModal').classList.contains('is-active'),
        sparkAnims: [...document.querySelectorAll('#successModal .modal-mark .mark__spark')]
          .reduce((n, el) => n + el.getAnimations().length, 0),
      }));
      if (closedState.active || closedState.sparkAnims !== 0) {
        failures.push(`${modalRoute} modal failed close check: ${JSON.stringify(closedState)}`);
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  const summary = {
    cells: results.length,
    passed: results.filter((r) => r.ok).length,
    failures: failures.length,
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
