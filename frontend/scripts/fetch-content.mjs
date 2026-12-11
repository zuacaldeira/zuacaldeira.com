// Takes the build's content snapshot from the content API (D25).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SECTIONS = [
  ['home', 'hero'],
  ['software', 'head'],
  ['software', 'lead'],
  ['software', 'work'],
  ['software', 'how'],
  ['software', 'proof'],
  ['publications', 'head'],
  ['publications', 'texts'],
  ['blog', 'head'],
  ['blog', 'empty'],
  ['blog', 'posts'],
  ['research', 'head'],
  ['research', 'paper'],
  ['research', 'results'],
  ['research', 'checked'],
  ['research', 'tool'],
  ['research', 'more'],
  // The chapters (about/piri …) join with Zua's text (D2, D11 in about.md).
  ['about', 'head'],
  ['about', 'route'],
  // Text several pages read, written as shared.json (D30).
  ['shared', 'paper'],
];
const LANGUAGES = ['en', 'de', 'pt'];

export async function fetchContent(api, { allowSamplePosts = false } = {}) {
  const snapshot = {};
  for (const [page, section] of SECTIONS) {
    for (const lang of LANGUAGES) {
      const url = `${api}/api/content/${page}/${section}?lang=${lang}`;
      const response = await fetch(url).catch((cause) => {
        throw new Error(`The content API cannot be reached at ${url}`, { cause });
      });
      if (!response.ok) {
        throw new Error(
          `No content for page ${page}, section ${section}, language ${lang} (${response.status})`,
        );
      }
      const body = await response.json();
      if (strings(body).some((s) => s.includes('[['))) {
        throw new Error(`Unfinished text (a gap marker) in page ${page}, section ${section}, language ${lang}`);
      }
      // A sample post is for the preview only (BLOG-SAMPLE-03, S2 in blog.md): production refuses it.
      const sample = !allowSamplePosts && (body.items ?? []).find((item) => page === 'blog' && item.sample);
      if (sample) {
        throw new Error(
          `Sample post ${sample.slug} in blog/posts: the preview only (ALLOW_SAMPLE_POSTS=1); replace it with a real post before building for production`,
        );
      }
      ((snapshot[page] ??= {})[section] ??= {})[lang] = body;
    }
  }
  return snapshot;
}

// Every string in a stored section, however deep (D9 in about.md: no gap marker reaches a page).
const strings = (value) =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(strings)
      : [];

/** Writes the snapshot as one file per page, `<dir>/<page>.json` (D21). */
export function writeSnapshot(snapshot, dir) {
  mkdirSync(dir, { recursive: true });
  for (const [page, sections] of Object.entries(snapshot)) {
    writeFileSync(join(dir, `${page}.json`), JSON.stringify(sections, null, 2) + '\n');
  }
}

// npm run content: CONTENT_API (the build's backend, compose.build.yml) into the snapshot, one file
// per page, which `@page-content/<page>` names in tsconfig.app.json (D21).
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const api = process.env.CONTENT_API ?? 'http://127.0.0.1:8081';
  const out = fileURLToPath(new URL('../src/app/content/generated', import.meta.url));
  try {
    writeSnapshot(await fetchContent(api, { allowSamplePosts: process.env.ALLOW_SAMPLE_POSTS === '1' }), out);
    console.log(`Content snapshot from ${api} written to ${out}`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
