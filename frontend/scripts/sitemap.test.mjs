// Unit tests for the sitemap written from the content snapshot (S11 to S13 in docs/examples/blog.md).
// Run: npm run test:scripts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sitemap } from './sitemap.mjs';

const SITE = 'https://zuacaldeira.com';
const PAGES = ['en', 'de', 'pt'].flatMap((lang) =>
  ['home', 'about', 'software', 'research', 'publications', 'blog', 'running', 'contact'].map(
    (page) => `${SITE}/${lang}/${page}`,
  ),
);
const entries = (xml) =>
  [...xml.matchAll(/<url>(.*?)<\/url>/gs)].map(([, inner]) => ({
    loc: inner.match(/<loc>([^<]*)<\/loc>/)?.[1],
    lastmod: inner.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1] ?? null,
  }));

test('BLOG-SITEMAP-01: every post is in the sitemap once, at its English address, with its date', () => {
  const xml = sitemap([
    { slug: 'second', date: '2027-01-08' },
    { slug: 'first', date: '2027-01-01' },
  ]);
  assert.deepEqual(entries(xml).slice(24), [
    { loc: `${SITE}/en/blog/second`, lastmod: '2027-01-08' },
    { loc: `${SITE}/en/blog/first`, lastmod: '2027-01-01' },
  ]);
  assert.equal(entries(xml).filter(({ loc }) => /\/(de|pt)\/blog\/./.test(loc)).length, 0);
});

test('BLOG-SITEMAP-02: a sample post is not in the sitemap', () => {
  const xml = sitemap([
    { slug: 'sample-post', date: '2026-12-11', sample: true },
    { slug: 'first', date: '2027-01-01' },
  ]);
  assert.deepEqual(entries(xml).slice(24).map(({ loc }) => loc), [`${SITE}/en/blog/first`]);
  assert.doesNotMatch(xml, /sample-post/);
});

test('BLOG-SITEMAP-03: without posts the sitemap holds the 24 pages, in order, without dates', () => {
  const xml = sitemap([]);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\n/);
  assert.match(xml, /<\/urlset>\n$/);
  assert.deepEqual(entries(xml), PAGES.map((loc) => ({ loc, lastmod: null })));
});
