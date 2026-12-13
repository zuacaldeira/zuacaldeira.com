// Unit tests for the build's content snapshot (D25). A local HTTP server stands in for the
// content API; the real one is checked by the backend's integration tests and the acceptance run.
// Run: npm run test:scripts. Examples: docs/examples/home.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fetchContent, writeSitemap, writeSnapshot } from './fetch-content.mjs';

const heroIn = (lang) => ({ headline: `headline ${lang}`, lede: `lede ${lang}` });
const headIn = (lang) => ({ eyebrow: `eyebrow ${lang}`, heading: 'Software', intro: `intro ${lang}` });
const leadIn = (lang) => ({ kicker: `kicker ${lang}`, labels: { question: `question ${lang}` } });
const workIn = (lang) => ({ heading: `heading ${lang}`, rows: [{ id: 'reticulatep' }] });
const howIn = (lang) => ({ heading: `heading ${lang}`, steps: [{ title: `title ${lang}` }] });
const paperIn = (lang) => ({ eyebrow: `eyebrow ${lang}`, year: 2026 });
const proofIn = (lang) => ({ kicker: `kicker ${lang}` });
const textsIn = (lang) =>({ read: `read ${lang}`, items: [{ id: 'ice2026', year: 2026 }] });

// Answers GET /api/content/{page}/{section}?lang=xx from `stored`; anything else is 404.
async function fakeApi(stored) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const [, , , page, section] = url.pathname.split('/');
    const body = stored[page]?.[section]?.[url.searchParams.get('lang')];
    res.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(body ? JSON.stringify(body) : '');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

// RS-HEAD-07 (D26): the API holds no `research/wall`, and the snapshot does not ask for it.
test('RS-HEAD-07: the snapshot holds every section of every language as the API answers it, the wall none of them', async (t) => {
  const stored = everything();
  const api = await fakeApi(stored);
  t.after(api.close);

  assert.deepEqual(await fetchContent(api.url), stored);
});

test('HOME-HERO-06: a hero missing in de stops the build, naming page, section and language', async (t) => {
  const api = await fakeApi({ home: { hero: { en: heroIn('en'), pt: heroIn('pt') } } });
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page home, section hero, language de (404)',
  });
});

test('SW-PAGE-09: a Software head missing in de stops the build, naming page, section and language', async (t) => {
  const hero = { en: heroIn('en'), de: heroIn('de'), pt: heroIn('pt') };
  const api = await fakeApi({ home: { hero }, software: { head: { en: headIn('en'), pt: headIn('pt') } } });
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page software, section head, language de (404)',
  });
});

test('SW-PAGE-09: a Software lead missing in pt stops the build, naming page, section and language', async (t) => {
  const all = (make) => ({ en: make('en'), de: make('de'), pt: make('pt') });
  const api = await fakeApi({
    home: { hero: all(heroIn) },
    software: { head: all(headIn), lead: { en: leadIn('en'), de: leadIn('de') } },
  });
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page software, section lead, language pt (404)',
  });
});

test('SW-PAGE-09: a Software work missing in de stops the build, naming page, section and language', async (t) => {
  const all = (make) => ({ en: make('en'), de: make('de'), pt: make('pt') });
  const api = await fakeApi({
    home: { hero: all(heroIn) },
    software: { head: all(headIn), lead: all(leadIn), work: { en: workIn('en'), pt: workIn('pt') } },
  });
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page software, section work, language de (404)',
  });
});

test('SW-PAGE-09: a Software how missing in pt stops the build, naming page, section and language', async (t) => {
  const all = (make) => ({ en: make('en'), de: make('de'), pt: make('pt') });
  const api = await fakeApi({
    home: { hero: all(heroIn) },
    software: { head: all(headIn), lead: all(leadIn), work: all(workIn), how: { en: howIn('en'), de: howIn('de') } },
  });
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page software, section how, language pt (404)',
  });
});

// Every section the snapshot asks for, in every language, from one test API (D30: shared/paper).
const everything = () => {
  const all = (make) => ({ en: make('en'), de: make('de'), pt: make('pt') });
  return {
    home: { hero: all(heroIn) },
    shared: { paper: all(paperIn) },
    software: { head: all(headIn), lead: all(leadIn), work: all(workIn), how: all(howIn), proof: all(proofIn) },
    publications: { head: all(headIn), texts: all(textsIn) },
    blog: {
      head: all(headIn),
      empty: all((lang) => ({ heading: `heading ${lang}` })),
      posts: all((lang) => ({ minutes: `{n} min ${lang}`, items: [{ slug: 'a-real-post', title: 'A real post' }] })),
    },
    research: {
      head: all(headIn),
      paper: all((lang) => ({ kind: `kind ${lang}`, abstract: 'We prove …' })),
      results: all((lang) => ({ heading: `heading ${lang}` })),
      checked: all((lang) => ({ heading: `heading ${lang}`, figures: [{ value: '108' }] })),
      tool: all((lang) => ({ heading: `heading ${lang}`, title: 'reticulateP' })),
      more: all((lang) => ({ heading: `heading ${lang}` })),
    },
    about: {
      head: all(headIn),
      route: all((lang) => ({ label: `label ${lang}`, stops: [{ id: 'piri', place: 'Piri' }] })),
    },
  };
};

test('ABOUT-05: an About head missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.about.head.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page about, section head, language de (404)',
  });
});

test('ABOUT-05: the About route missing in pt stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.about.route.pt;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page about, section route, language pt (404)',
  });
});

test('ABOUT-P-05 (D9): a gap marker in any stored string stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  stored.about.route.de.stops[0].place = 'Piri [[gap: the village]]';
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'Unfinished text (a gap marker) in page about, section route, language de',
  });
});

test('SW-PAGE-09 (D30): the shared paper labels missing in pt stop the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.shared.paper.pt;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page shared, section paper, language pt (404)',
  });
});

test('SW-PAGE-09: the Software band missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.software.proof.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page software, section proof, language de (404)',
  });
});

test('WR-PAGE-09: a Publications head missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.publications.head.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page publications, section head, language de (404)',
  });
});

test('WR-PAGE-09: the Publications list missing in pt stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.publications.texts.pt;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page publications, section texts, language pt (404)',
  });
});

test('BLOG-PAGE-08: a Blog head missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.blog.head.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page blog, section head, language de (404)',
  });
});

test('BLOG-PAGE-08: the Blog empty state missing in pt stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.blog.empty.pt;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page blog, section empty, language pt (404)',
  });
});

test('RS-PAGE-05: a Research head missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.research.head.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page research, section head, language de (404)',
  });
});

test('RS-PAGE-05: the Research paper card missing in de stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.research.paper.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page research, section paper, language de (404)',
  });
});

test('RS-PAGE-05: the Research tool missing in pt stops the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.research.tool.pt;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page research, section tool, language pt (404)',
  });
});

test('SW-PAGE-14 (D21): the snapshot is written as one file per page, each with only its own sections', (t) => {
  const dir = mkdtempSync(join(import.meta.dirname, '.tmp-snapshot-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const snapshot = { home: { hero: { en: heroIn('en') } }, software: { head: { en: headIn('en') } } };

  writeSnapshot(snapshot, dir);

  assert.deepEqual(readdirSync(dir).toSorted(), ['home.json', 'software.json']);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'home.json'), 'utf8')), snapshot.home);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'software.json'), 'utf8')), snapshot.software);
});

test('HOME-HERO-17: an API that cannot be reached stops the build, naming its URL', async () => {
  const api = await fakeApi({});
  api.close(); // the port is now free: nothing answers there

  await assert.rejects(fetchContent(api.url), {
    message: `The content API cannot be reached at ${api.url}/api/content/home/hero?lang=en`,
  });
});

const withSample = () => {
  const stored = everything();
  for (const lang of ['en', 'de', 'pt'])
    stored.blog.posts[lang].items.unshift({ slug: 'sample-post', title: 'Sample', sample: true });
  return stored;
};

test('BLOG-SAMPLE-03: a sample post stops the build unless it is a preview, naming the post', async (t) => {
  const api = await fakeApi(withSample());
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message:
      'Sample post sample-post in blog/posts: the preview only (ALLOW_SAMPLE_POSTS=1); replace it with a real post before building for production',
  });
});

test('BLOG-SAMPLE-04: the preview build takes the sample post', async (t) => {
  const stored = withSample();
  const api = await fakeApi(stored);
  t.after(api.close);

  assert.deepEqual(await fetchContent(api.url, { allowSamplePosts: true }), stored);
});

test('BLOG-LIST-08: the Blog posts missing in de stop the build, naming page, section and language', async (t) => {
  const stored = everything();
  delete stored.blog.posts.de;
  const api = await fakeApi(stored);
  t.after(api.close);

  await assert.rejects(fetchContent(api.url), {
    message: 'No content for page blog, section posts, language de (404)',
  });
});

test('BLOG-SAMPLE-05: only the preview build allows sample posts', () => {
  const workflow = readFileSync(join(import.meta.dirname, '../../.github/workflows/build-site.yml'), 'utf8');
  const lines = workflow.split('\n').filter((line) => line.includes('ALLOW_SAMPLE_POSTS'));
  assert.deepEqual(
    lines.map((line) => line.trim()),
    ["ALLOW_SAMPLE_POSTS: ${{ inputs.preview && '1' || '' }}"],
  );
});

// Slice 4 (S8, S10 in blog.md): what a post's body may hold, checked before the build.
const withBody = (body) => {
  const stored = everything();
  for (const lang of ['en', 'de', 'pt'])
    stored.blog.posts[lang].items.unshift({ slug: 'a-post', title: 'A post', body });
  return stored;
};
const publicWith = (t, ...files) => {
  const dir = mkdtempSync(join(tmpdir(), 'public-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const file of files) {
    mkdirSync(join(dir, dirname(file)), { recursive: true });
    writeFileSync(join(dir, file), '<svg/>');
  }
  return dir;
};
const FIGURE = { type: 'figure', src: '/blog/a-post/sketch.svg', alt: 'A sketch.', width: 640, height: 400 };

test('BLOG-BODY-05: a block the page cannot show stops the build, naming the post, the block and its type', async (t) => {
  const api = await fakeApi(withBody([{ type: 'p', text: 'One.' }, { type: 'table', rows: [] }]));
  t.after(api.close);

  await assert.rejects(fetchContent(api.url, { publicDir: publicWith(t) }), {
    message: 'Post a-post, block 2: type table cannot be shown (p, h2, quote, code, figure)',
  });
});

for (const [what, figure, message] of [
  ['without its description', { ...FIGURE, alt: ' ' }, 'Post a-post, block 1: a figure needs its alt text'],
  ['without its size', { ...FIGURE, width: undefined }, 'Post a-post, block 1: a figure needs its width and height'],
  ['outside the post', { ...FIGURE, src: 'https://example.com/x.png' }, 'Post a-post, block 1: a figure\'s src must be under /blog/a-post/'],
  ['without its file', { ...FIGURE, src: '/blog/a-post/gone.svg' }, 'Post a-post, block 1: /blog/a-post/gone.svg is not in the site (public/)'],
]) {
  test(`BLOG-BODY-06: a figure ${what} stops the build, naming the post and what is wrong`, async (t) => {
    const api = await fakeApi(withBody([figure]));
    t.after(api.close);

    await assert.rejects(fetchContent(api.url, { publicDir: publicWith(t, 'blog/a-post/sketch.svg') }), { message });
  });
}

test('BLOG-BODY-06: a post with a quote, code and a figure whose file is there is taken', async (t) => {
  const stored = withBody([
    { type: 'quote', text: 'Said.', source: 'Someone' },
    { type: 'code', text: 'a\n  b' },
    { ...FIGURE, caption: 'A caption.' },
  ]);
  const api = await fakeApi(stored);
  t.after(api.close);

  assert.deepEqual(await fetchContent(api.url, { publicDir: publicWith(t, 'blog/a-post/sketch.svg') }), stored);
});

test('BLOG-BODY-07: the sample post\'s figure is in the site', () => {
  assert.ok(existsSync(join(import.meta.dirname, '../public/blog/sample-post/post-page.svg')));
});

// Slice 5 (S11 in blog.md): the snapshot writes the sitemap into the site.
test('BLOG-SITEMAP-04: the sitemap is written into the site from the snapshot\'s English posts', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'public-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const snapshot = everything();
  snapshot.blog.posts.en.items = [{ slug: 'a-real-post', date: '2027-01-08' }];
  snapshot.blog.posts.de.items = [{ slug: 'not-this-one', date: '2027-01-08' }];

  writeSitemap(snapshot, dir);

  const xml = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml[^>]*\?>\n<urlset /);
  assert.match(xml, /<loc>https:\/\/zuacaldeira\.com\/en\/blog\/a-real-post<\/loc>/);
  assert.doesNotMatch(xml, /not-this-one/);
});

test('BLOG-SITEMAP-04: the sitemap in the site is written, not kept in git', () => {
  const ignore = readFileSync(join(import.meta.dirname, '../.gitignore'), 'utf8').split('\n');
  assert.ok(ignore.includes('/public/sitemap.xml'));
});
