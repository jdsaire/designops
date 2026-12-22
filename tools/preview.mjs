#!/usr/bin/env node
/**
 * tools/preview.mjs — Targeted headless Chromium screenshot utility for visual iteration.
 * Zero root dependencies: resolves playwright-core / playwright from NODE_PATH
 * or /tmp/{pw-ci,pw-local}/node_modules. Standard Node 22 built-ins otherwise.
 *
 * Usage:
 *   node tools/preview.mjs --routes /work/accreditapass/ \
 *     --viewports 1440x900,390x844 --themes dark,light \
 *     --states hero,scroll-down,scroll-up --out /tmp/preview-out
 *
 * State tokens (--states, comma-separated):
 *   hero                  Top of page (scrollY = 0)
 *   scroll-down           Scrolled down (min 650px or 45% of doc height)
 *   scroll-up             Scrolled down then back up slightly (sticky coexistence)
 *   full                  Full-page screenshot
 *   scroll:<px|selector>  Scroll to numeric Y offset or CSS selector
 *   hover:<selector>      Scroll into view and hover element before capture
 *   click:<selector>      Scroll into view, click element, wait, then capture
 *   hold:<selector>       Move pointer onto element and hold mouse down for :active
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
};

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

function normalizeRoute(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

function parseViewport(raw) {
  const m = raw.trim().match(/^(\d+)x(\d+)$/i);
  if (!m) throw new Error(`Invalid viewport "${raw}". Expected WxH (e.g. 1440x900).`);
  return { width: Number(m[1]), height: Number(m[2]), label: `${m[1]}x${m[2]}` };
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'home';
}

function parseArgs(argv) {
  let routes = ['/'];
  let viewports = [parseViewport('1440x900'), parseViewport('390x844')];
  let themes = ['dark'];
  let states = ['hero'];
  let outDir = '/tmp/preview-out';
  let waitMs = 350;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--routes' && argv[i + 1]) {
      routes = argv[++i].split(',').map(normalizeRoute).filter(Boolean);
    } else if (arg === '--viewports' && argv[i + 1]) {
      viewports = argv[++i].split(',').map(parseViewport);
    } else if (arg === '--themes' && argv[i + 1]) {
      themes = argv[++i].split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    } else if (arg === '--states' && argv[i + 1]) {
      states = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    } else if (arg === '--wait' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (!Number.isNaN(n) && n >= 0) waitMs = n;
    } else if (arg === '--help' || arg === '-h') {
      process.stdout.write(
        'Usage: node tools/preview.mjs [--routes /,/work/accreditapass/] '
        + '[--viewports 1440x900,390x844] [--themes dark,light] '
        + '[--states hero,scroll-down,scroll-up,full,scroll:SEL,hover:SEL,click:SEL,hold:SEL] '
        + '[--out /tmp/preview-out] [--wait 350]\n',
      );
      process.exit(0);
    }
  }

  for (const theme of themes) {
    if (theme !== 'dark' && theme !== 'light') {
      throw new Error(`Invalid theme "${theme}". Expected dark or light.`);
    }
  }

  return { routes, viewports, themes, states, outDir, waitMs };
}

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let filePath = path.join(rootDir, decodeURIComponent(reqUrl.pathname));

    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    const stat = fs.statSync(filePath);
    const range = req.headers.range;

    if (range && (ext === '.mp3' || ext === '.mp4')) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Number(match[2]) : stat.size - 1;
        res.writeHead(206, {
          'Content-Type': mime,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': stat.size,
      'Accept-Ranges': ext === '.mp3' || ext === '.mp4' ? 'bytes' : 'none',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function applyState(page, state, waitMs) {
  let fullPage = false;

  if (state === 'hero') {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  } else if (state === 'full') {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    fullPage = true;
  } else if (state === 'scroll-down') {
    await page.evaluate(() => {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(maxY, Math.max(650, Math.round(maxY * 0.45)));
      window.scrollTo({ top: target, behavior: 'instant' });
    });
    await page.waitForTimeout(160);
    await page.evaluate(() => window.scrollBy({ top: 180, behavior: 'instant' }));
  } else if (state === 'scroll-up') {
    await page.evaluate(() => {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const down = Math.min(maxY, Math.max(900, Math.round(maxY * 0.45)));
      window.scrollTo({ top: down, behavior: 'instant' });
    });
    await page.waitForTimeout(180);
    await page.evaluate(() => window.scrollBy({ top: -180, behavior: 'instant' }));
  } else if (state.startsWith('scroll:')) {
    const target = state.slice('scroll:'.length);
    if (/^\d+$/.test(target)) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Number(target));
    } else {
      await page.locator(target).first().scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy({ top: -110, behavior: 'instant' }));
    }
  } else if (state.startsWith('hover:')) {
    const sel = state.slice('hover:'.length);
    const loc = page.locator(sel).first();
    await loc.scrollIntoViewIfNeeded();
    await loc.hover();
  } else if (state.startsWith('click:')) {
    const sel = state.slice('click:'.length);
    const loc = page.locator(sel).first();
    await loc.scrollIntoViewIfNeeded();
    await loc.click();
  } else if (state.startsWith('hold:')) {
    const sel = state.slice('hold:'.length);
    const loc = page.locator(sel).first();
    await loc.scrollIntoViewIfNeeded();
    const box = await loc.boundingBox();
    if (!box) throw new Error(`Element not visible for hold: "${sel}"`);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
  } else {
    throw new Error(`Unsupported state token "${state}".`);
  }

  await page.waitForTimeout(waitMs);
  return { fullPage, releaseMouse: state.startsWith('hold:') };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const resolvedOut = path.resolve(opts.outDir);
  if (resolvedOut.startsWith(ROOT + path.sep) || resolvedOut === ROOT) {
    process.stderr.write(`WARN: --out (${resolvedOut}) is inside the repository tree. Prefer /tmp/ or an external directory.\n`);
  }
  fs.mkdirSync(resolvedOut, { recursive: true });

  const { chromium } = loadPlaywright();
  const { server, baseUrl } = await startStaticServer(ROOT);
  const browser = await chromium.launch({ headless: true });

  const captures = [];
  const errors = [];

  try {
    for (const route of opts.routes) {
      for (const theme of opts.themes) {
        for (const vp of opts.viewports) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            colorScheme: theme,
            reducedMotion: 'no-preference',
          });

          await context.addInitScript((targetTheme) => {
            try {
              localStorage.setItem('jds-theme', targetTheme);
            } catch {
              // ignore storage errors
            }
          }, theme);

          const page = await context.newPage();
          const pageErrors = [];
          page.on('pageerror', (err) => pageErrors.push(`pageerror: ${err.message}`));
          page.on('console', (msg) => {
            if (msg.type() === 'error') pageErrors.push(`console.error: ${msg.text()}`);
          });

          const url = `${baseUrl}${route}`;
          await page.goto(url, { waitUntil: 'load' });
          await page.evaluate(async () => {
            if (document.fonts && document.fonts.ready) await document.fonts.ready;
          });
          await page.waitForTimeout(opts.waitMs);

          const themeState = await page.evaluate(() => ({
            theme: document.documentElement.getAttribute('data-theme') || 'dark',
            lang: document.documentElement.getAttribute('lang') || 'es',
          }));

          for (const state of opts.states) {
            const { fullPage, releaseMouse } = await applyState(page, state, opts.waitMs);
            const filename = `${slugify(route)}-${themeState.lang}-${theme}-${vp.label}-${slugify(state)}.png`;
            const filePath = path.join(resolvedOut, filename);
            await page.screenshot({ path: filePath, fullPage });
            if (releaseMouse) await page.mouse.up();

            captures.push({
              route,
              lang: themeState.lang,
              theme,
              viewport: vp.label,
              state,
              file: filePath,
            });
          }

          if (pageErrors.length) {
            errors.push({ route, theme, viewport: vp.label, errors: pageErrors });
          }
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  process.stdout.write(`${JSON.stringify({ outDir: resolvedOut, count: captures.length, captures, errors }, null, 2)}\n`);
}

main().catch((err) => {
  process.stderr.write(`${err.stack || err.message}\n`);
  process.exit(1);
});
