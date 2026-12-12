// Acceptance tests for the Blog page in a real browser: on a phone, the list's contrast in light and
// dark, and the tiles without motion (BLOG-PAGE-09, BLOG-LIST-09, 10, BLOG-TILES-05 in
// docs/examples/blog.md). Since slice 2 the seed holds one post (the sample), so the built page shows
// the list; BLOG-EMPTY-04's card is no longer built (its words are held by the unit specs).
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
const open = async (path, width, colorScheme = 'light', reducedMotion = 'no-preference') => {
  const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme, reducedMotion });
  const page = await context.newPage();
  await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('[ngh]').length === 0, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
};

for (const lang of ['en', 'de', 'pt']) {
  test(`BLOG-PAGE-09, BLOG-LIST-09: /${lang}/blog fits a 390 px phone, every link in main at least 44 px tall`, async () => {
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
      // Three links in main: the sample post's tile, its title and its LinkedIn link.
      assert.deepEqual(measured, { page: 390, past: [], links: 3, short: [] });
    } finally {
      await context.close();
    }
  });
}

for (const lang of ['en', 'de']) {
  for (const theme of ['light', 'dark']) {
    test(`BLOG-LIST-10: on /${lang}/blog (1280, ${theme}), every text in the list and the legend is at 4.5:1 or more`, async () => {
      const { context, page } = await open(`/${lang}/blog`, 1280, theme);
      try {
        const texts = [
          ...(await contrastsIn(page, 'section.post-rows')),
          ...(await contrastsIn(page, '.post-tiles__legend')),
        ];
        assert.ok(texts.length >= 8, `the list is read: ${JSON.stringify(texts)}`);
        assert.deepEqual(texts.filter(({ contrast }) => contrast < 4.5), [], JSON.stringify(texts));
      } finally {
        await context.close();
      }
    });
  }
}

test('BLOG-TILES-05: with reduced motion wanted, no tile is laid in', async () => {
  const { context, page } = await open('/en/blog', 1280, 'light', 'reduce');
  try {
    const animated = await page.evaluate(() =>
      [...document.querySelectorAll('.post-tile')].map((el) => getComputedStyle(el).animationName),
    );
    assert.ok(animated.length >= 2, `tiles: ${animated.length}`);
    assert.deepEqual(animated.filter((name) => name !== 'none'), []);
  } finally {
    await context.close();
  }
});

test('BLOG-POST-12: /de/blog/sample-post fits a 390 px phone, every link in main at least 44 px tall', async () => {
  const { context, page } = await open('/de/blog/sample-post', 390);
  try {
    const measured = await page.evaluate(() => {
      const shown = (el) => el.getClientRects().length > 0;
      const links = [...document.querySelectorAll('main a')].filter(shown);
      return {
        page: document.documentElement.scrollWidth,
        links: links.length,
        short: links.filter((el) => el.getBoundingClientRect().height < 44).map((el) => el.textContent.trim()),
      };
    });
    // The way back, Also on LinkedIn, Comment on LinkedIn, All posts; no rail under 900 px.
    assert.deepEqual(measured, { page: 390, links: 4, short: [] });
  } finally {
    await context.close();
  }
});

test('BLOG-BODY-08: on a 390 px phone the code and the figure stay inside the column', async () => {
  const { context, page } = await open('/de/blog/sample-post', 390);
  try {
    const measured = await page.evaluate(() => {
      const column = document.querySelector('article').getBoundingClientRect();
      const inside = (sel) => {
        const r = document.querySelector(sel).getBoundingClientRect();
        return r.left >= column.left - 0.5 && r.right <= column.right + 0.5;
      };
      return {
        page: document.documentElement.scrollWidth,
        code: inside('pre.post-page__code'),
        codeScrolls: (() => { const pre = document.querySelector('pre.post-page__code'); return pre.scrollWidth > pre.clientWidth; })(),
        figure: inside('figure.post-page__figure img'),
        quote: inside('figure.post-page__quote'),
      };
    });
    assert.deepEqual(measured, { page: 390, code: true, codeScrolls: false, figure: true, quote: true });
  } finally {
    await context.close();
  }
});

for (const theme of ['light', 'dark']) {
  test(`BLOG-POST-12, BLOG-BODY-08: on /en/blog/sample-post (1280, ${theme}), every text (quote, code, caption included) is at 4.5:1 or more, the rail shown`, async () => {
    const { context, page } = await open('/en/blog/sample-post', 1280, theme);
    try {
      const texts = [...(await contrastsIn(page, 'main'))];
      assert.ok(texts.length >= 12, `the page is read: ${texts.length}`);
      assert.deepEqual(texts.filter(({ contrast }) => contrast < 4.5), [], JSON.stringify(texts.filter(({ contrast }) => contrast < 4.5)));
      assert.ok(await page.locator('nav.post-page__rail').isVisible(), 'the rail is hidden at 1280');
    } finally {
      await context.close();
    }
  });
}
