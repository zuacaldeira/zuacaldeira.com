// Acceptance tests for the Blog page in a real browser: on a phone, and the empty card's contrast in
// light and dark (BLOG-PAGE-09, BLOG-EMPTY-04 in docs/examples/blog.md).
// Run `npm run build` first, then `npm run acceptance:browser`. CHROMIUM_PATH picks a Chromium of
// your own, as in shell-phone.test.mjs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';
import { contrastsIn } from './contrast.mjs';

const site = join(import.meta.dirname, '../../dist/zuacaldeira-com/browser');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

const file = (url) => {
  const path = normalize(decodeURIComponent(new URL(url, 'http://x').pathname));
  const asFile = join(site, path);
  if (existsSync(asFile) && statSync(asFile).isFile()) return asFile;
  const asPage = join(site, path, 'index.html');
  return existsSync(asPage) ? asPage : join(site, '404/index.html');
};
const server = createServer((req, res) => {
  const f = file(req.url ?? '/');
  res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' });
  res.end(readFileSync(f));
});

const chromiumPath = () => {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  if (existsSync(chromium.executablePath())) return undefined;
  const cache = join(homedir(), '.cache/ms-playwright');
  return (existsSync(cache) ? readdirSync(cache) : [])
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    .map((d) => join(cache, d, 'chrome-linux64/chrome'))
    .find(existsSync);
};

let browser;
let origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ executablePath: chromiumPath() });
});
after(async () => {
  await browser?.close();
  server.close();
});

// Opens a page at a width and theme, once Angular has taken over the prerendered page.
const open = async (path, width, colorScheme = 'light') => {
  const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme });
  const page = await context.newPage();
  await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('[ngh]').length === 0, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
};

for (const lang of ['en', 'de', 'pt']) {
  test(`BLOG-PAGE-09: /${lang}/blog fits a 390 px phone, every link in main at least 44 px tall`, async () => {
    const { context, page } = await open(`/${lang}/blog`, 390);
    try {
      const measured = await page.evaluate(() => {
        const shown = (el) => el.getClientRects().length > 0;
        return {
          page: document.documentElement.scrollWidth,
          past: [...document.querySelectorAll('main *')]
            .filter(shown)
            .filter((el) => el.getBoundingClientRect().right > 390.5)
            .map((el) => `${el.tagName.toLowerCase()}.${el.className} ${Math.round(el.getBoundingClientRect().right)}`),
          links: [...document.querySelectorAll('main a')].filter(shown).length,
          short: [...document.querySelectorAll('main a')]
            .filter(shown)
            .filter((el) => el.getBoundingClientRect().height < 44)
            .map((el) => el.textContent.trim()),
        };
      });
      assert.deepEqual(measured, { page: 390, past: [], links: 2, short: [] });
    } finally {
      await context.close();
    }
  });
}

for (const lang of ['en', 'de']) {
  for (const theme of ['light', 'dark']) {
    test(`BLOG-EMPTY-04: on /${lang}/blog (1280, ${theme}), every text in the empty card is at 4.5:1 or more`, async () => {
      const { context, page } = await open(`/${lang}/blog`, 1280, theme);
      try {
        const texts = [
          ...(await contrastsIn(page, 'section.blog-empty')),
          ...(await contrastsIn(page, '.post-tiles__legend')),
        ];
        assert.ok(texts.length >= 6, `the card is read: ${JSON.stringify(texts)}`);
        assert.deepEqual(texts.filter(({ contrast }) => contrast < 4.5), [], JSON.stringify(texts));
      } finally {
        await context.close();
      }
    });
  }
}
