// Optional local browser QA; requires Playwright and a running build with NEXT_PUBLIC_POSTHOG_KEY set.
//   node scripts/check-page-views.cjs            (PAGE_VIEW_URL, default http://127.0.0.1:3000)
// PostHog counts a page view on load and on in-app page changes, and sends nothing before consent,
// after Reject, or about a private page. Every PostHog request is answered here: none leaves the machine.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { gunzipSync } = require('node:zlib');
const base = process.env.PAGE_VIEW_URL || 'http://127.0.0.1:3000';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
  const open = async (optIn, choice) => {
    const ctx = await browser.newContext({ userAgent: UA, viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false })); // PostHog drops events from automated browsers
    if (choice) await ctx.addInitScript((c) => localStorage.getItem('dormscape-cookie-consent') ?? localStorage.setItem('dormscape-cookie-consent', c), choice);
    const hits = [], bodies = [];
    await ctx.route(/posthog\.com/, (r) => {
      hits.push(r.request().url());
      const buf = r.request().postDataBuffer();
      if (buf) { let s; try { s = gunzipSync(buf).toString(); } catch { s = buf.toString(); if (s.startsWith('data=')) s = Buffer.from(decodeURIComponent(s.slice(5)), 'base64').toString(); } bodies.push(s); }
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{}' });
    });
    await ctx.route(/googletagmanager|google-analytics/, (r) => r.abort());
    await ctx.route('**/api/consent-region', (r) => r.fulfill({ json: { optIn } }));
    const page = await ctx.newPage();
    const views = () => bodies.flatMap((b) => { try { const j = JSON.parse(b); return [].concat(j.batch ?? j); } catch { return []; } }).filter((e) => e.event === '$pageview').map((e) => new URL(e.properties.$current_url).pathname);
    return { ctx, page, hits, bodies, views };
  };
  const go = async (t, path, wait = 4000) => { await t.page.goto(base + path); await t.page.waitForTimeout(wait); };
  const nav = async (t, path) => { await t.page.evaluate((p) => { const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === p); a.click(); }, path); await t.page.waitForURL(base + path); await t.page.waitForTimeout(4000); };
  try {
    await Promise.all([
      (async () => { const t = await open(true); await go(t, '/about'); await nav(t, '/pricing'); assert.equal(t.hits.length, 0, 'EU visitor, no choice: PostHog was contacted');
        assert.equal(await t.page.evaluate(() => document.cookie.includes('ph_') || Object.keys(localStorage).some((k) => k.startsWith('ph_'))), false);
        await t.page.getByRole('button', { name: /accept/i }).click(); await t.page.waitForTimeout(4000); assert.deepEqual(t.views(), ['/pricing'], 'Accept starts counting at once'); await t.ctx.close(); })(),
      (async () => { const t = await open(false); await go(t, '/about'); await nav(t, '/pricing'); assert.deepEqual(t.views(), ['/about', '/pricing'], 'opt-out region: the load and the in-app change');
        assert.ok(!t.bodies.some((b) => b.includes('$snapshot')), 'no session recording');
        await t.page.getByRole('button', { name: /reject/i }).click(); await t.page.waitForTimeout(3500); const n = t.bodies.length; await nav(t, '/about'); assert.equal(t.bodies.length, n, 'Reject mid-visit stops it'); await t.ctx.close(); })(),
      (async () => { const t = await open(false, 'rejected'); await go(t, '/about'); assert.equal(t.hits.length, 0, 'rejected: nothing'); await t.ctx.close(); })(),
      (async () => { const t = await open(false, 'accepted'); await go(t, '/rooms'); assert.equal(t.hits.length, 0, 'private page: nothing');
        await go(t, '/about'); await nav(t, '/rooms'); await nav(t, '/pricing'); assert.deepEqual(t.views(), ['/about', '/pricing']);
        assert.ok(!t.bodies.some((b) => /\/rooms/.test(b.replace(/"\$el[^]*?(?="\$|$)/g, ''))), 'a private path leaked'); await t.ctx.close(); })(),
    ]);
    console.log('PASS: page views on load and in-app, nothing before consent, after Reject, or from a private page.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
