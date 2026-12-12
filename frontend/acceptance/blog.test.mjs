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

// Slice 2 (BLOG-02): the seed holds one post, the sample, so the built pages show the list and
// no empty card. The empty card's cases (BLOG-EMPTY-01 to 03) are held by the unit specs with
// content that has no posts (blog.spec.ts).
const SAMPLE = {
  title: 'Sample post: how a post will look here',
  summary: "A placeholder on the preview only: it shows a post's row and tile until the first real post replaces it.",
};
const ROW = {
  en: { date: '11 Dec 2026', topic: 'Lab', mins: '1 min read', lang: null, linkedin: 'Also on LinkedIn', newTab: 'opens in a new tab', sample: 'Sample', panel: '1 post, one tile', topics: ['Learning', 'Lab'] },
  de: { date: '11. Dez. 2026', topic: 'Labor', mins: '1 Min. Lesezeit', lang: 'Auf Englisch', linkedin: 'Auch auf LinkedIn', newTab: 'öffnet in einem neuen Tab', sample: 'Beispiel', panel: '1 Beitrag, eine Kachel', topics: ['Lernen', 'Labor'] },
  pt: { date: '11 dez. 2026', topic: 'Laboratório', mins: '1 min de leitura', lang: 'Em inglês', linkedin: 'Também no LinkedIn', newTab: 'abre num novo separador', sample: 'Exemplo', panel: '1 post, um azulejo', topics: ['Aprendizagem', 'Laboratório'] },
};

// The list's <section class="post-rows"> and its rows.
const list = (html) => html.match(/<section\b[^>]*class="[^"]*\bpost-rows\b[^"]*"[^>]*>(.*?)<\/section>/s)?.[1] ?? '';
const rows = (html) => [...list(html).matchAll(/<li\b[^>]*class="[^"]*\bpost\b[^"]*"[^>]*>(.*?)<\/li>/gs)].map(([, inner]) => inner);

test('BLOG-LIST-01: with a post, the page lists it under a hidden heading and shows no empty card', () => {
  const html = page('en/blog');
  assert.equal(rows(html).length, 1);
  assert.match(list(html), /<h2\b[^>]*class="[^"]*\bvisually-hidden\b[^"]*"[^>]*>\s*Blog\s*<\/h2>/);
  assert.doesNotMatch(html, /class="[^"]*\bblog-empty\b/);
});

test('BLOG-LIST-02 to 04, SAMPLE-01: a row shows the date, topic, sample tag, title and summary in the page language', () => {
  for (const lang of LANGS) {
    const [row] = rows(page(`${lang}/blog`));
    const want = ROW[lang];
    assert.match(row, /<time\b[^>]*datetime="2026-12-11"[^>]*>/, lang);
    assert.deepEqual(
      {
        date: texts(row, 'time'),
        topic: texts(row, 'span', 'post__topic'),
        sample: texts(row, 'span', 'post__sample'),
        title: texts(row, 'h3', 'post__title'),
        summary: texts(row, 'p', 'post__summary'),
      },
      { date: [want.date], topic: [want.topic], sample: [want.sample], title: [SAMPLE.title], summary: [SAMPLE.summary] },
      lang,
    );
    const english = [...row.matchAll(/<(h3|p)\b[^>]*class="[^"]*\bpost__(title|summary)\b[^"]*"([^>]*)>/g)].map(
      ([tag]) => /\slang="en"/.test(tag),
    );
    assert.deepEqual(english, lang === 'en' ? [false, false] : [true, true], `${lang}: lang="en"`);
    assert.doesNotMatch(row, /2026-12-11<|>\s*2026-12-11/, `${lang}: the ISO date as text`);
  }
});

test('BLOG-LIST-05, 06: a row says its reading time, that it is English, and links LinkedIn in a new tab', () => {
  for (const lang of LANGS) {
    const [row] = rows(page(`${lang}/blog`));
    const want = ROW[lang];
    assert.deepEqual(texts(row, 'p', 'post__mins'), [want.mins], lang);
    assert.deepEqual(texts(row, 'p', 'post__lang'), want.lang ? [want.lang] : [], lang);
    assert.deepEqual(
      links(row).filter(({ target }) => target),
      [
        {
          href: 'https://linkedin.com/in/zuacaldeira',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: `${want.linkedin} ↗ (${want.newTab})`,
        },
      ],
      lang,
    );
  }
});

test('BLOG-TILES-01, 02, 04: one tile per post named by it, the hidden "next" tile, the legend in words', () => {
  for (const lang of LANGS) {
    const html = page(`${lang}/blog`);
    const want = ROW[lang];
    const panel = html.match(/<ul\b([^>]*class="[^"]*\bpost-tiles\b[^"]*"[^>]*)>(.*?)<\/ul>/s);
    assert.ok(panel, `${lang}: no tile list`);
    assert.match(panel[1], new RegExp(`aria-label="${want.panel}"`), lang);
    const tiles = [...panel[2].matchAll(/<li\b([^>]*)>/g)].map(([, attrs]) => attrs);
    assert.equal(tiles.length, 2, `${lang}: the post's tile and the next tile`);
    // Since slice 3 the tile is the link to its post, named by it (BLOG-TILES-06).
    assert.match(panel[2], new RegExp(`<a\\b[^>]*aria-label="${SAMPLE.title} \\(${want.date}\\)"`), lang);
    assert.match(tiles[1], /aria-hidden="true"/, `${lang}: the next tile is read aloud`);
    assert.doesNotMatch(panel[2], /post-tile--ghost/, `${lang}: ghost tiles`);
    assert.deepEqual(texts(html, 'span', 'post-tiles__legend-item'), [want.panel, ...want.topics], lang);
  }
});
