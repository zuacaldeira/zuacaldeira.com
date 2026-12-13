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

// Slice 5 (S14 in blog.md): scrolling marks the section being read in the rail.
test('BLOG-RAIL-07: on /en/blog/sample-post at 1280, scrolling to the second section marks it, back at the top none', async () => {
  const { context, page } = await open('/en/blog/sample-post', 1280);
  const marked = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('nav.post-page__rail a')].map((a) => ({
        current: a.getAttribute('aria-current'),
        rule: getComputedStyle(a).boxShadow,
      })),
    );
  try {
    const before = await marked();
    assert.ok(before.length >= 2, `rail links: ${before.length}`);
    assert.deepEqual(before.map(({ current }) => current), before.map(() => null));
    await page.evaluate(() => {
      const second = document.querySelectorAll('article h2')[1];
      // The site scrolls smoothly; the test jumps, so it reads the place it asked for.
      window.scrollTo({ top: second.getBoundingClientRect().top + window.scrollY - 40, behavior: 'instant' });
    });
    await page.waitForFunction(() => document.querySelectorAll('nav.post-page__rail a')[1]?.getAttribute('aria-current'), null, { timeout: 3000 });
    const after = await marked();
    assert.deepEqual(after.map(({ current }) => current), after.map((_, i) => (i === 1 ? 'location' : null)));
    assert.match(after[1].rule, /^rgb\([^)]*\) 3px 0px 0px 0px inset$/);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => !document.querySelector('nav.post-page__rail a[aria-current]'), null, { timeout: 3000 });
  } finally {
    await context.close();
  }
});

// Slice 5 (S15 in blog.md): a row and its tile answer each other.
for (const motion of ['no-preference', 'reduce']) {
  test(`BLOG-WASH-05: on /en/blog (1280, motion ${motion}), resting on a row washes it${motion === 'reduce' ? ', the tile stays still' : ' and lifts its tile'}`, async () => {
    const { context, page } = await open('/en/blog', 1280, 'light', motion);
    const look = () =>
      page.evaluate(() => ({
        row: getComputedStyle(document.querySelector('li.post')).backgroundImage,
        tile: getComputedStyle(document.querySelector('.post-tile__face')).transform,
      }));
    try {
      const calm = await look();
      assert.deepEqual(calm, { row: 'none', tile: 'none' });
      await page.hover('li.post .post__summary');
      await page.waitForTimeout(400);
      const on = await look();
      assert.notEqual(on.row, 'none', 'the row is not washed');
      if (motion === 'reduce') assert.equal(on.tile, 'none');
      else assert.notEqual(on.tile, 'none', 'the tile does not lift');
    } finally {
      await context.close();
    }
  });
}

for (const theme of ['light', 'dark']) {
  test(`BLOG-WASH-06: on /en/blog (1280, ${theme}), a washed row reads at 4.5:1 or more against the wash`, async () => {
    const { context, page } = await open('/en/blog', 1280, theme);
    try {
      await page.hover('li.post .post__summary');
      const texts = await page.evaluate(() => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const rgba = (css) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = '#000';
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          return [r, g, b, a / 255];
        };
        const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)];
        const rgb = (css) => over(rgba(css), [255, 255, 255]);
        const lum = (c) =>
          c.map((v) => v / 255).map((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4))
            .reduce((sum, s, i) => sum + s * [0.2126, 0.7152, 0.0722][i], 0);
        const row = document.querySelector('li.post');
        // The wash at its strongest, where the gradient starts (`--post-wash`), laid over the page.
        const start = getComputedStyle(row).getPropertyValue('--post-wash').trim();
        if (!start) return [{ text: 'no --post-wash on the row', contrast: 0 }];
        let page = [255, 255, 255];
        for (let e = row.parentElement; e; e = e.parentElement) {
          const c = rgba(getComputedStyle(e).backgroundColor);
          if (c[3] === 1) { page = c.slice(0, 3); break; }
        }
        const wash = over(rgba(start), page);
        return [...row.querySelectorAll('*')]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()))
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const [a, b] = [lum(rgb(getComputedStyle(el).color)), lum(wash)].sort((x, y) => y - x);
            return { text: el.textContent.trim().slice(0, 30), contrast: Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100 };
          });
      });
      assert.ok(texts.length >= 4, `the row is read: ${texts.length}`);
      assert.deepEqual(texts.filter(({ contrast }) => contrast < 4.5), []);
    } finally {
      await context.close();
    }
  });
}
