// Acceptance tests for the Blog page, read from the prerendered build.
// Run `npm run build` first, then `npm run acceptance`. Examples: docs/examples/blog.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { holding } from './loaded.mjs';
import { menu } from './menu.mjs';

const browser = join(import.meta.dirname, '../dist/zuacaldeira-com/browser');
const page = (route) => readFileSync(join(browser, route, 'index.html'), 'utf8');

const text = (inner) =>
  inner
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const texts = (html, tag, cls) =>
  [...html.matchAll(new RegExp(`<${tag}\\b([^>]*)>(.*?)</${tag}>`, 'gs'))]
    .filter(([, attrs]) => !cls || new RegExp(`class="[^"]*\\b${cls}\\b`).test(attrs))
    .map(([, , inner]) => text(inner));

const head = (html) => ({
  eyebrow: texts(html, 'p', 'page-head__eyebrow'),
  h1: texts(html, 'h1'),
  intro: texts(html, 'p', 'page-head__intro'),
});

const LANGS = ['en', 'de', 'pt'];

const HEAD = {
  en: {
    eyebrow: ['Notes, about once a week'],
    h1: ['Blog'],
    intro: [
      'What I am learning, and what the lab is trying out. Shorter and less finished than the papers, which are under Publications.',
    ],
  },
  de: {
    eyebrow: ['Notizen, etwa einmal pro Woche'],
    h1: ['Blog'],
    intro: [
      'Was ich gerade lerne und was im Labor ausprobiert wird. Kürzer und weniger fertig als die Paper unter Publikationen.',
    ],
  },
  pt: {
    eyebrow: ['Notas, mais ou menos uma por semana'],
    h1: ['Blog'],
    intro: [
      'O que estou a aprender e o que o laboratório anda a experimentar. Mais curtos e menos acabados do que os artigos, que estão em Publicações.',
    ],
  },
};

// The empty card (BLOG-EMPTY-01, 02): the <section class="blog-empty">.
const empty = (html) => html.match(/<section\b[^>]*class="[^"]*\bblog-empty\b[^"]*"[^>]*>(.*?)<\/section>/s)?.[1] ?? '';
const links = (html) =>
  [...html.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, attrs, inner]) => ({
    href: attrs.match(/\shref="([^"]*)"/)?.[1] ?? null,
    target: attrs.match(/\starget="([^"]*)"/)?.[1] ?? null,
    rel: attrs.match(/\srel="([^"]*)"/)?.[1] ?? null,
    text: text(inner),
  }));

test('BLOG-HEAD-02: the German Blog page opens in German: eyebrow, one <h1>, the intro', () => {
  const html = page('de/blog');
  assert.match(html, /<html lang="de"/);
  assert.deepEqual(head(html), HEAD.de);
});

test('BLOG-HEAD-01, 03: the en and pt Blog pages open with their own head', () => {
  assert.deepEqual(
    { en: head(page('en/blog')), pt: head(page('pt/blog')) },
    { en: HEAD.en, pt: HEAD.pt },
  );
});

test('BLOG-PAGE-01: the Blog page is built in every language, with its lang and alternates', () => {
  assert.deepEqual(LANGS.filter((lang) => !existsSync(join(browser, lang, 'blog', 'index.html'))), []);
  for (const lang of LANGS) assert.match(page(`${lang}/blog`), new RegExp(`<html lang="${lang}"`));
  const alternates = [...page('pt/blog').matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)">/g)].map(
    ([, l, href]) => `${l} ${href}`,
  );
  assert.deepEqual(alternates, [
    'en https://zuacaldeira.com/en/blog',
    'de https://zuacaldeira.com/de/blog',
    'pt https://zuacaldeira.com/pt/blog',
    'x-default https://zuacaldeira.com/en/blog',
  ]);
});

test('BLOG-PAGE-02: the browser tab reads "Alexandre Zua Caldeira — Blog" in every language', () => {
  assert.deepEqual(
    LANGS.map((lang) => page(`${lang}/blog`).match(/<title>(.*?)<\/title>/)?.[1]),
    LANGS.map(() => 'Alexandre Zua Caldeira — Blog'),
  );
});

const MENU = {
  en: ['software', 'research', 'publications', 'blog', 'about'],
  de: ['Software', 'Forschung', 'Publikationen', 'Blog', 'Über mich'],
  pt: ['software', 'investigação', 'publicações', 'blog', 'sobre'],
};
const PAGES = ['software', 'research', 'publications', 'blog', 'about'];

test('BLOG-PAGE-03, P-01: the menu has five pages, blog fourth, in each language', () => {
  assert.deepEqual(
    Object.fromEntries(LANGS.map((lang) => [lang, menu(page(`${lang}/home`))])),
    Object.fromEntries(LANGS.map((lang) => [lang, PAGES.map((p, i) => `${MENU[lang][i]} → /${lang}/${p}`)])),
  );
});

test('BLOG-PAGE-04: the menu shows blog as the page you are on, and only it', () => {
  assert.deepEqual(
    menu(page('pt/blog')).filter((link) => link.endsWith('(current)')),
    ['blog → /pt/blog (current)'],
  );
});

test('BLOG-PAGE-05: the sitemap lists the Blog page in every language, 24 pages in all', () => {
  const urls = [...readFileSync(join(browser, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)].map(
    ([, url]) => url,
  );
  assert.equal(urls.length, 24);
  assert.deepEqual(
    urls.filter((url) => url.endsWith('/blog')),
    LANGS.map((lang) => `https://zuacaldeira.com/${lang}/blog`),
  );
});

test('BLOG-PAGE-07: the Blog page downloads only its own text', () => {
  const own = 'What I am learning, and what the lab is trying out.';
  assert.notDeepEqual(holding('en/blog', own), []);
  assert.deepEqual(
    {
      publications: holding('en/blog', 'Papers on session types, and on tools that check code against its specification'),
      home: holding('en/blog', 'I build software, and prove its protocols hold.'),
      fromHome: holding('en/home', own),
    },
    { publications: [], home: [], fromHome: [] },
  );
});

const EMPTY = {
  en: [
    'No posts yet',
    'The first one is on its way. After that, about one a week: what I am learning, and what the lab is trying out.',
    'Weekly, from December 2026',
    'Read the papers',
    'Follow on LinkedIn',
    'opens in a new tab',
  ],
  de: [
    'Noch keine Beiträge',
    'Der erste ist unterwegs. Danach etwa einer pro Woche: was ich gerade lerne und was im Labor ausprobiert wird.',
    'Wöchentlich, ab Dezember 2026',
    'Die Paper lesen',
    'Auf LinkedIn folgen',
    'öffnet in einem neuen Tab',
  ],
  pt: [
    'Ainda não há posts',
    'O primeiro está a caminho. Depois, mais ou menos um por semana: o que estou a aprender e o que o laboratório anda a experimentar.',
    'Semanal, a partir de dezembro de 2026',
    'Ler os artigos',
    'Seguir no LinkedIn',
    'abre num novo separador',
  ],
};

test('BLOG-EMPTY-01: with no posts the page says so in its language, and has no list of posts', () => {
  for (const lang of LANGS) {
    const card = empty(page(`${lang}/blog`));
    const [heading, sentence, when] = EMPTY[lang];
    assert.deepEqual(
      { h2: texts(card, 'h2'), p: texts(card, 'p').slice(0, 2) },
      { h2: [heading], p: [sentence, when] },
      lang,
    );
    assert.doesNotMatch(page(`${lang}/blog`), /class="[^"]*\bpost-rows\b/, `${lang}: a list of posts`);
  }
});

test('BLOG-EMPTY-02: the card leads to Publications in this tab and to LinkedIn in a new tab, and says so', () => {
  for (const lang of LANGS) {
    const [, , , papers, follow, newTab] = EMPTY[lang];
    const card = empty(page(`${lang}/blog`));
    assert.deepEqual(
      links(card),
      [
        { href: `/${lang}/publications`, target: null, rel: null, text: papers },
        {
          href: 'https://linkedin.com/in/zuacaldeira',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: `${follow} ↗ (${newTab})`,
        },
      ],
      lang,
    );
    assert.match(card, /<span[^>]*aria-hidden="true"[^>]*>↗<\/span>/, `${lang}: the arrow is read aloud`);
  }
});

test('BLOG-EMPTY-03: the untiled panel is a picture: hidden from screen readers, six tiles, its legend in words', () => {
  const LEGEND = { en: 'One tile per post', de: 'Eine Kachel pro Beitrag', pt: 'Um azulejo por post' };
  for (const lang of LANGS) {
    const html = page(`${lang}/blog`);
    const panel = html.match(/<div\b[^>]*class="[^"]*\bpost-tiles\b[^"]*"[^>]*>(.*?)<\/div>\s*<p\b/s);
    assert.ok(panel, `${lang}: no tile panel`);
    assert.match(panel[0], /^<div\b[^>]*aria-hidden="true"/, `${lang}: the panel is read aloud`);
    assert.equal([...panel[1].matchAll(/class="[^"]*\bpost-tile\b/g)].length, 6, `${lang}: tiles`);
    assert.deepEqual(texts(html, 'p', 'post-tiles__legend'), [LEGEND[lang]], lang);
  }
});
