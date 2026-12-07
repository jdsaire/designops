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

const RETIRED_RE = /(?:switch\.css|\/logos\/jdigital|jdigital-logo-mini2\.svg)/i;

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
    // 1. Direct root /favicon.ico + adaptive SVG check
    const icoRes = await fetch(`${baseUrl}/favicon.ico`);
    const icoBuf = Buffer.from(await icoRes.arrayBuffer());
    if (icoRes.status !== 200 || icoBuf.length < 100) {
      failures.push(`favicon.ico: expected 200 >=100B, got ${icoRes.status} (${icoBuf.length}B)`);
    }

    for (const scheme of ['dark', 'light']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
      const iconCheck = await page.evaluate(async (sch) => {
        const link = document.querySelector(`link[rel="icon"][media="(prefers-color-scheme: ${sch})"]`);
        if (!link) return { ok: false, reason: 'missing link tag' };
        const href = link.href;
        const r = await fetch(href);
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = href; });
        return { ok: r.status === 200 && img.naturalWidth === 64, status: r.status, w: img.naturalWidth, href };
      }, scheme);
      if (!iconCheck.ok) {
        failures.push(`adaptive icon (${scheme}): ${JSON.stringify(iconCheck)}`);
      }
      await ctx.close();
    }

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
          const ver = document.querySelector('.nav__version')?.textContent?.trim() || '';
          const themeAttr = document.documentElement.getAttribute('data-theme');
          const themeOk = m.theme === 'light' ? themeAttr === 'light' : themeAttr === null;
          const navStateCount = document.querySelectorAll('[data-nav-state]').length;
          return { csp, overflow, ver, themeOk, navStateCount };
        }, mode);

        if (metrics.csp.length) cellErrors.push(`CSP violations: ${metrics.csp.join('; ')}`);
        if (metrics.overflow > 1) cellErrors.push(`horizontal overflow: ${metrics.overflow}px`);
        if (!metrics.ver) cellErrors.push('missing .nav__version text');
        if (!metrics.themeOk) cellErrors.push(`theme attribute mismatch for ${mode.theme}`);
        if (metrics.navStateCount > 0) cellErrors.push(`stale data-nav-state attributes: ${metrics.navStateCount}`);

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

    // 3. Contact & Feedback #successModal visual + live theme-toggle verification
    for (const modalRoute of ['/contact/', '/feedback/']) {
      const slug = modalRoute.replace(/\//g, '');
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(() => {
        localStorage.setItem('jds-lang', 'EN');
        localStorage.removeItem('jds-theme');
      });
      const page = await ctx.newPage();
      await page.goto(`${baseUrl}${modalRoute}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      // Open #successModal in Site dark mode (white modal -> jd-monogram-light.svg visible)
      await page.evaluate(() => {
        const m = document.getElementById('successModal');
        m.classList.add('is-active');
        m.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
      });
      await page.waitForTimeout(350);

      const darkState = await page.evaluate(() => {
        const forDark = document.querySelector('#successModal .modal-logo--for-dark');
        const forLight = document.querySelector('#successModal .modal-logo--for-light');
        const winBg = getComputedStyle(document.querySelector('#successModal .modal-window')).backgroundColor;
        return {
          winBg,
          forDarkDisplay: getComputedStyle(forDark).display,
          forDarkSrc: forDark.getAttribute('src'),
          forDarkW: forDark.naturalWidth,
          forLightDisplay: getComputedStyle(forLight).display,
        };
      });
      if (
        darkState.forDarkDisplay !== 'block' ||
        darkState.forLightDisplay !== 'none' ||
        darkState.forDarkW !== 64 ||
        !darkState.forDarkSrc.includes('jd-monogram-light.svg')
      ) {
        failures.push(`${modalRoute} modal dark-mode polarity check failed: ${JSON.stringify(darkState)}`);
      }
      await page.screenshot({ path: path.join(outDir, `${slug}-modal-dark.png`) });

      // Live toggle to Site light mode while modal is open (#0A0A0A modal -> jd-monogram-dark.svg visible)
      await page.evaluate(() => document.getElementById('themeLight').click());
      await page.waitForTimeout(250);

      const lightState = await page.evaluate(() => {
        const forDark = document.querySelector('#successModal .modal-logo--for-dark');
        const forLight = document.querySelector('#successModal .modal-logo--for-light');
        const winBg = getComputedStyle(document.querySelector('#successModal .modal-window')).backgroundColor;
        return {
          themeAttr: document.documentElement.getAttribute('data-theme'),
          winBg,
          forDarkDisplay: getComputedStyle(forDark).display,
          forLightDisplay: getComputedStyle(forLight).display,
          forLightSrc: forLight.getAttribute('src'),
          forLightW: forLight.naturalWidth,
        };
      });
      if (
        lightState.themeAttr !== 'light' ||
        lightState.forLightDisplay !== 'block' ||
        lightState.forDarkDisplay !== 'none' ||
        lightState.forLightW !== 64 ||
        !lightState.forLightSrc.includes('jd-monogram-dark.svg')
      ) {
        failures.push(`${modalRoute} modal light-mode polarity check failed: ${JSON.stringify(lightState)}`);
      }
      await page.screenshot({ path: path.join(outDir, `${slug}-modal-light.png`) });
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
