// Acceptance tests for a post's page and the list's links to it, read from the prerendered build.
// Run `npm run build` first, then `npm run acceptance`. Examples: docs/examples/blog.md, slice 3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { menu } from './menu.mjs';

const browser = join(import.meta.dirname, '../dist/zuacaldeira-com/browser');
const page = (route) => readFileSync(join(browser, route, 'index.html'), 'utf8');
const text = (inner) => inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const texts = (html, tag, cls) =>
  [...html.matchAll(new RegExp(`<${tag}\\b([^>]*)>(.*?)</${tag}>`, 'gs'))]
    .filter(([, attrs]) => !cls || new RegExp(`class="[^"]*\\b${cls}\\b`).test(attrs))
    .map(([, , inner]) => text(inner));
const links = (html) =>
  [...html.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].map(([, attrs, inner]) => ({
    href: attrs.match(/\shref="([^"]*)"/)?.[1] ?? null,
    target: attrs.match(/\starget="([^"]*)"/)?.[1] ?? null,
    text: text(inner),
  }));

const LANGS = ['en', 'de', 'pt'];
const SLUG = 'sample-post';
const TITLE = 'Sample post: how a post will look here';
const SUMMARY = "A placeholder on the preview only: it shows a post's row and tile until the first real post replaces it.";
const HEAD = {
  en: { back: 'All posts', date: '11 December 2026', topic: 'Lab', mins: '1 min read', sample: 'Sample', by: 'By Alexandre Zua Caldeira', lang: [] },
  de: { back: 'Alle Beiträge', date: '11. Dezember 2026', topic: 'Labor', mins: '1 Min. Lesezeit', sample: 'Beispiel', by: 'Von Alexandre Zua Caldeira', lang: ['Auf Englisch'] },
  pt: { back: 'Todos os posts', date: '11 de dezembro de 2026', topic: 'Laboratório', mins: '1 min de leitura', sample: 'Exemplo', by: 'Por Alexandre Zua Caldeira', lang: ['Em inglês'] },
};
const postHead = (html) => html.match(/<header\b[^>]*class="[^"]*\bpost-page__head\b[^"]*"[^>]*>(.*?)<\/header>/s)?.[1] ?? '';
const article = (html) => html.match(/<article\b([^>]*)>(.*?)<\/article>/s);

test('BLOG-POST-05: the German post page opens with the way back, the long date, the topic, the reading time and the tag', () => {
  const head = postHead(page(`de/blog/${SLUG}`));
  assert.deepEqual(links(head)[0], { href: '/de/blog', target: null, text: HEAD.de.back });
  assert.match(head, /<time\b[^>]*datetime="2026-12-11"/);
  assert.deepEqual(
    {
      date: texts(head, 'time'),
      topic: texts(head, 'span', 'post__topic'),
      mins: texts(head, 'span', 'post-page__mins'),
      sample: texts(head, 'span', 'post__sample'),
    },
    { date: [HEAD.de.date], topic: [HEAD.de.topic], mins: [HEAD.de.mins], sample: [HEAD.de.sample] },
  );
});

test('BLOG-POST-01, 02: every post has a page in every language, its tab named by the post', () => {
  assert.deepEqual(LANGS.filter((lang) => !existsSync(join(browser, lang, 'blog', SLUG, 'index.html'))), []);
  for (const lang of LANGS) {
    const html = page(`${lang}/blog/${SLUG}`);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.equal(html.match(/<title>(.*?)<\/title>/)?.[1], `${TITLE} — Alexandre Zua Caldeira`, lang);
  }
});

test('BLOG-POST-03: every language points search engines to the English page, once', () => {
  for (const lang of LANGS) {
    assert.deepEqual(
      [...page(`${lang}/blog/${SLUG}`).matchAll(/<link rel="canonical" href="([^"]*)">/g)].map(([, href]) => href),
      [`https://zuacaldeira.com/en/blog/${SLUG}`],
      lang,
    );
  }
  assert.doesNotMatch(page('en/blog'), /rel="canonical"/, 'the list has no canonical of a post');
});

test('BLOG-POST-04: the menu shows blog as the page you are on', () => {
  assert.deepEqual(
    menu(page(`pt/blog/${SLUG}`)).filter((link) => link.endsWith('(current)')),
    ['blog → /pt/blog (current)'],
  );
});

test('BLOG-POST-06: the title, the summary as lede, the byline, English said on de and pt', () => {
  for (const lang of LANGS) {
    const head = postHead(page(`${lang}/blog/${SLUG}`));
    assert.deepEqual(
      {
        h1: texts(head, 'h1'),
        lede: texts(head, 'p', 'post-page__lede'),
        by: texts(head, 'p', 'post-page__by'),
        lang: texts(head, 'p', 'post-page__lang'),
      },
      { h1: [TITLE], lede: [SUMMARY], by: [HEAD[lang].by], lang: HEAD[lang].lang },
      lang,
    );
    const english = [...head.matchAll(/<(h1|p)\b[^>]*class="[^"]*\b(post-page__title|post-page__lede)\b[^"]*"[^>]*>/g)].map(
      ([tag]) => /\slang="en"/.test(tag),
    );
    assert.deepEqual(english, lang === 'en' ? [false, false] : [true, true], `${lang}: lang="en"`);
  }
});

// The article's top-level blocks: p, h2 (with its id), the quote and figure (by class), pre.
const blocks = (inner) =>
  [...inner.matchAll(/<(p|h2|figure|pre)\b([^>]*)>(.*?)<\/\1>/gs)].map(([, tag, a, body]) => {
    if (tag === 'h2') return `h2#${a.match(/\sid="([^"]*)"/)?.[1]} ${text(body)}`;
    if (tag === 'p') return `p ${text(body).slice(0, 30)}`;
    return `${tag}.${a.match(/\bclass="([^"]*)"/)?.[1]}`;
  });

test('BLOG-POST-07, BLOG-BODY-07: the article holds the body in order, English on de and pt', () => {
  const [, attrs, inner] = article(page(`de/blog/${SLUG}`));
  assert.match(attrs, /\slang="en"/);
  assert.deepEqual(blocks(inner), [
    'p This is a sample post. It is h',
    'h2#what-a-post-page-holds What a post page holds',
    'p A head with the date, the topi',
    'figure.post-page__quote',
    'pre.post-page__code',
    'figure.post-page__figure',
    'h2#where-posts-come-from Where the posts come from',
    'p Each post is written by Zua, a',
  ]);
  assert.doesNotMatch(article(page(`en/blog/${SLUG}`))[1], /\slang="en"/);
});

test("BLOG-BODY-07: the sample's quote, code and figure, its picture in the build", () => {
  const [, , inner] = article(page(`de/blog/${SLUG}`));
  assert.deepEqual(texts(inner, 'blockquote'), ['Shorter and less finished than the papers.']);
  assert.deepEqual(texts(inner, 'figcaption'), ['The Blog page', 'A post page on a wide screen.']);
  assert.equal(inner.match(/<code\b[^>]*>(.*?)<\/code>/s)?.[1], 'body:\n  - p\n  - h2\n  - quote\n  - code\n  - figure');
  const img = inner.match(/<img\b([^>]*)>/)?.[1] ?? '';
  const attr = (name) => img.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  assert.deepEqual(
    ['src', 'alt', 'width', 'height', 'loading'].map(attr),
    ['/blog/sample-post/post-page.svg', 'A sketch of a post page: the head, the text in a column, and its sections listed beside it.', '640', '400', 'lazy'],
  );
  assert.ok(existsSync(join(browser, 'blog/sample-post/post-page.svg')), 'the picture is in the build');
});

test('BLOG-POST-13: the language links of a post page lead to the same post', () => {
  const html = page(`de/blog/${SLUG}`);
  const hrefs = [...html.matchAll(/<a\b[^>]*hreflang="([a-z]+)"[^>]*href="([^"]*)"/g)].map(([, l, h]) => `${l} ${h}`);
  assert.deepEqual([...new Set(hrefs)], LANGS.map((l) => `${l} /${l}/blog/${SLUG}`));
});

test('BLOG-POST-08: the rail lists the sections in the page language', () => {
  const html = page(`pt/blog/${SLUG}`);
  const rail = html.match(/<nav\b([^>]*class="[^"]*\bpost-page__rail\b[^"]*"[^>]*)>(.*?)<\/nav>/s);
  assert.ok(rail, 'no rail');
  assert.match(rail[1], /aria-label="Nesta página"/);
  assert.deepEqual(
    links(rail[2]).map(({ href, text }) => `${text} → ${href}`),
    ['What a post page holds → #what-a-post-page-holds', 'Where the posts come from → #where-posts-come-from'],
  );
});

test('BLOG-POST-09, 10: the end: LinkedIn in a new tab, no neighbours for the one post, all posts', () => {
  const html = page(`en/blog/${SLUG}`);
  const end = html.match(/<section\b[^>]*class="[^"]*\bpost-page__end\b[^"]*"[^>]*>(.*?)<\/section>/s)?.[1] ?? '';
  assert.deepEqual(links(end), [
    { href: 'https://linkedin.com/in/zuacaldeira', target: '_blank', text: 'Comment on LinkedIn ↗ (opens in a new tab)' },
    { href: '/en/blog', target: null, text: 'All posts → Blog' },
  ]);
});

test('BLOG-LIST-11, BLOG-TILES-06: the list links the post from its title and its tile', () => {
  for (const lang of LANGS) {
    const html = page(`${lang}/blog`);
    const title = html.match(/<h3\b[^>]*class="[^"]*post__title[^"]*"[^>]*>(.*?)<\/h3>/s)[1];
    assert.deepEqual(links(title).map(({ href, text }) => `${text} → ${href}`), [`${TITLE} → /${lang}/blog/${SLUG}`], lang);
    const tile = html.match(/<ul\b[^>]*class="[^"]*\bpost-tiles\b[^"]*"[^>]*>(.*?)<\/ul>/s)[1];
    const anchors = [...tile.matchAll(/<a\b([^>]*)>/g)].map(([, a]) => [a.match(/\shref="([^"]*)"/)?.[1], a.match(/\saria-label="([^"]*)"/)?.[1]]);
    assert.deepEqual(anchors, [[`/${lang}/blog/${SLUG}`, `${TITLE} (${{ en: '11 Dec 2026', de: '11. Dez. 2026', pt: '11 dez. 2026' }[lang]})`]], lang);
  }
});

// Slice 5 (S14 in blog.md): the rail is marked by the reader's scrolling, so the built page marks nothing.
test('BLOG-RAIL-06: without a script the rail marks no section', () => {
  for (const lang of LANGS) {
    const rail = page(`${lang}/blog/${SLUG}`).match(/<nav\b[^>]*class="[^"]*\bpost-page__rail\b[^"]*"[^>]*>(.*?)<\/nav>/s);
    assert.ok(rail, `no rail on /${lang}`);
    assert.doesNotMatch(rail[1], /aria-current/);
  }
});
