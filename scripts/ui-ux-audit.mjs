#!/usr/bin/env node
/**
 * ui-ux-audit.mjs — baseline / after measurement for the UI/UX workflow.
 *
 * Usage:
 *   npm run audit:ui -- --url http://localhost:3000/ --name home --out reports/ui-ux/2026-12-29-home --state before
 *
 * Options:
 *   --url <url>        Page to audit (required)
 *   --name <slug>      File prefix (default: "page")
 *   --out <dir>        Output folder (default: reports/ui-ux/<name>)
 *   --state <s>        "before" | "after" (default: "before")
 *   --no-mobile        Skip the 390×844 mobile pass
 *   --chrome <path>    Chrome executable (else CHROME_PATH or common paths)
 *   --max-desktop <n>  Max desktop viewport shots (default 10)
 *   --max-mobile <n>   Max mobile viewport shots (default 5)
 *
 * Output:
 *   <out>/<state>/<name>-desktop-01.png …
 *   <out>/<state>/<name>-mobile-01.png …
 *   <out>/metrics.json  (merged by state)
 *
 * Uses Chrome DevTools Protocol with Node built-ins only (no extra dependencies).
 * Excludes the dev-only comment overlay (.pcl-*) from all metrics.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function parseArgs(argv) {
  const args = {
    url: '',
    name: 'page',
    out: '',
    state: 'before',
    mobile: true,
    chrome: process.env.CHROME_PATH || '',
    maxDesktop: 10,
    maxMobile: 5,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--url') args.url = next();
    else if (a === '--name') args.name = next();
    else if (a === '--out') args.out = next();
    else if (a === '--state') args.state = next();
    else if (a === '--chrome') args.chrome = next();
    else if (a === '--max-desktop') args.maxDesktop = Number(next()) || 10;
    else if (a === '--max-mobile') args.maxMobile = Number(next()) || 5;
    else if (a === '--no-mobile') args.mobile = false;
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.url) {
  console.error('Missing --url. Example: npm run audit:ui -- --url http://localhost:3000/ --name home');
  process.exit(1);
}
if (!['before', 'after'].includes(args.state)) {
  console.error('--state must be "before" or "after".');
  process.exit(1);
}
const slug = args.name.replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '') || 'page';
const root = process.cwd();
const outDir = path.resolve(root, args.out || path.join('reports', 'ui-ux', slug));
const stateDir = path.join(outDir, args.state);
mkdirSync(stateDir, { recursive: true });

function resolveChrome() {
  const candidates = [
    args.chrome,
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return '';
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) reject(new Error(JSON.stringify(m.error)));
        else resolve(m.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    }
    return r.result.value;
  }
  async screenshot(file) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(r.data, 'base64'));
  }
}

const metricsExpression = `(() => {
  const isDevOverlay = (e) => !!(e.closest && e.closest('[class*="pcl-"]'));
  const isVisible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const all = [...document.querySelectorAll('body *')].filter(e => isVisible(e) && !isDevOverlay(e) && !['SCRIPT','STYLE','NOSCRIPT','TEMPLATE'].includes(e.tagName));
  const textEls = all.filter(e => (e.textContent || '').trim().length > 0);
  const sizes = {};
  all.forEach(e => { const s = getComputedStyle(e).fontSize; sizes[s] = (sizes[s] || 0) + 1; });
  const colors = {};
  textEls.forEach(e => { const c = getComputedStyle(e).color; colors[c] = (colors[c] || 0) + 1; });
  const bgs = {};
  all.forEach(e => { const b = getComputedStyle(e).backgroundColor; if (b !== 'rgba(0, 0, 0, 0)') bgs[b] = (bgs[b] || 0) + 1; });
  const accentText = all.filter(e => /rgb\\(0, 136, 255\\)|rgb\\(77, 166, 255\\)/.test(getComputedStyle(e).color)).length;
  const accentBg = all.filter(e => /rgb\\(0, 136, 255\\)/.test(getComputedStyle(e).backgroundColor)).length;
  const whiteAlpha = Object.keys(colors).filter(c => /rgba\\(255, 255, 255, 0\\.\\d+\\)|oklab\\([^)]*\\/ 0\\.\\d+\\)/.test(c));
  const controls = [...document.querySelectorAll('button, .btn-primary, .btn-secondary, input, select, textarea, a[role="button"]')]
    .filter(e => isVisible(e) && !isDevOverlay(e))
    .map(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { tag: e.tagName, text: (e.textContent || e.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim().slice(0, 34), w: Math.round(r.width), h: Math.round(r.height), radius: s.borderTopLeftRadius, bg: s.backgroundColor }; });
  const headings = [...document.querySelectorAll('h1,h2,h3')].filter(e => isVisible(e) && !isDevOverlay(e)).map(e => ({ tag: e.tagName, text: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 46), fontSize: getComputedStyle(e).fontSize, fontWeight: getComputedStyle(e).fontWeight, letterSpacing: getComputedStyle(e).letterSpacing }));
  const overflowEls = all.filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; });
  const overflowSample = overflowEls.slice(0, 8).map(e => { const r = e.getBoundingClientRect(); return { tag: e.tagName, cls: (e.className && e.className.toString ? e.className.toString() : '').slice(0, 70), left: Math.round(r.left), right: Math.round(r.right) }; });
  return {
    title: document.title,
    url: location.href,
    viewport: { width: innerWidth, height: innerHeight },
    scrollWidth: document.documentElement.scrollWidth,
    pageHeight: document.documentElement.scrollHeight,
    fontFamilies: [...new Set(all.map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '')))],
    fontSizes: Object.entries(sizes).sort((a, b) => b[1] - a[1]),
    textColors: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 14),
    whiteAlphaColors: whiteAlpha,
    backgrounds: Object.entries(bgs).sort((a, b) => b[1] - a[1]).slice(0, 14),
    accent: { text: accentText, background: accentBg },
    controls,
    headings,
    overflowCount: overflowEls.length,
    overflowSample,
  };
})()`;

async function main() {
  // Server reachability check for http(s) URLs (gives a clear error before Chrome boots).
  if (/^https?:/i.test(args.url)) {
    try {
      const res = await fetch(args.url, { method: 'GET' });
      if (!res.ok) console.warn(`Warning: ${args.url} returned HTTP ${res.status}`);
    } catch (err) {
      throw new Error(`Cannot reach ${args.url}. Start the dev server first (npm run dev). ${err.message}`);
    }
  }

  const chromePath = resolveChrome();
  if (!chromePath) {
    throw new Error('Chrome not found. Pass --chrome "path\\to\\chrome.exe" or set CHROME_PATH.');
  }

  const port = 9410 + Math.floor(Math.random() * 200);
  const profileDir = path.join(os.tmpdir(), `ui-ux-audit-profile-${process.pid}-${Date.now()}`);
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${port}`,
      '--window-size=1440,1000',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  try {
    for (let i = 0; i < 80; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/json/version`);
        if (r.ok) break;
      } catch {}
      await sleep(250);
      if (i === 79) throw new Error('Chrome DevTools endpoint did not start in time.');
    }
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('No page target found in Chrome.');
    cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: args.url });
    await sleep(5000);

    // Trigger lazy-loaded media; disable smooth scrolling so measurement positions are exact.
    await cdp.eval(`(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += 700) window.scrollTo(0, y);
      window.scrollTo(0, 0);
      return true;
    })()`);
    await sleep(1200);
    const totalH = await cdp.eval('document.documentElement.scrollHeight');

    const desktopShots = [];
    for (let i = 0; i < args.maxDesktop; i++) {
      const y = i * 900;
      if (y >= totalH && i > 0) break;
      await cdp.eval(`window.scrollTo(0, ${y})`);
      await sleep(550);
      const file = path.join(stateDir, `${slug}-desktop-${String(i + 1).padStart(2, '0')}.png`);
      await cdp.screenshot(file);
      desktopShots.push({ y, file: path.relative(root, file) });
    }
    const desktop = await cdp.eval(metricsExpression);

    const result = {
      state: args.state,
      capturedAt: new Date().toISOString(),
      url: args.url,
      desktop,
      desktopShots,
    };

    if (args.mobile) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await sleep(1200);
      await cdp.eval(`(() => {
        document.documentElement.style.scrollBehavior = 'auto';
        const h = document.documentElement.scrollHeight;
        for (let y = 0; y < h; y += 600) window.scrollTo(0, y);
        window.scrollTo(0, 0);
        return true;
      })()`);
      await sleep(900);
      const mobileH = await cdp.eval('document.documentElement.scrollHeight');
      const mobileShots = [];
      for (let i = 0; i < args.maxMobile; i++) {
        const y = i * 800;
        if (y >= mobileH && i > 0) break;
        await cdp.eval(`window.scrollTo(0, ${y})`);
        await sleep(550);
        const file = path.join(stateDir, `${slug}-mobile-${String(i + 1).padStart(2, '0')}.png`);
        await cdp.screenshot(file);
        mobileShots.push({ y, file: path.relative(root, file) });
      }
      result.mobile = await cdp.eval(metricsExpression);
      result.mobileShots = mobileShots;
    }

    // Merge into metrics.json keyed by state so before/after live side by side.
    const metricsFile = path.join(outDir, 'metrics.json');
    let merged = { states: {} };
    if (existsSync(metricsFile)) {
      try {
        const prev = JSON.parse(readFileSync(metricsFile, 'utf8'));
        if (prev && typeof prev === 'object') merged = prev;
      } catch {}
    }
    if (!merged.states) merged.states = {};
    merged.states[args.state] = result;
    merged.updatedAt = new Date().toISOString();
    writeFileSync(metricsFile, JSON.stringify(merged, null, 2), 'utf8');

    const d = result.desktop;
    console.log(`UI audit [${args.state}] — ${args.url}`);
    console.log(`  Screenshots: ${desktopShots.length} desktop${result.mobile ? ` + ${result.mobileShots.length} mobile` : ''} → ${path.relative(root, stateDir)}`);
    console.log(`  Desktop ${d.viewport.width}px: scrollWidth=${d.scrollWidth}, pageHeight=${d.pageHeight}, overflowNodes=${d.overflowCount}`);
    console.log(`  Font sizes: ${d.fontSizes.map(([s, n]) => `${s}×${n}`).join(', ')}`);
    console.log(`  Accent: text=${d.accent.text}, background=${d.accent.background}`);
    if (result.mobile) {
      const m = result.mobile;
      console.log(`  Mobile ${m.viewport.width}px: scrollWidth=${m.scrollWidth}, pageHeight=${m.pageHeight}, overflowNodes=${m.overflowCount}`);
    }
    console.log(`  Metrics: ${path.relative(root, metricsFile)}`);
  } finally {
    try {
      if (cdp) await cdp.send('Browser.close');
    } catch {}
    await sleep(300);
    try {
      chrome.kill();
    } catch {}
    // Remove the throw-away Chrome profile so reports/ only keeps audit artifacts.
    for (let i = 0; i < 5; i++) {
      try {
        rmSync(profileDir, { recursive: true, force: true });
        break;
      } catch {
        await sleep(250);
      }
    }
  }
}

main().catch((err) => {
  console.error('UI audit failed:', err.message || err);
  process.exit(1);
});
