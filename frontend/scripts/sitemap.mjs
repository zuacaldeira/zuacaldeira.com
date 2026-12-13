// The site's sitemap, written from the content snapshot (S11 to S13 in docs/examples/blog.md).
// The pages are the ones the hand-written sitemap listed (BLOG-PAGE-05, 24 URLs; D41: no trailing
// slash; D43: no hreflang; D44: no priority); then every post once, at the English address its
// canonical names (BLOG-POST-03), dated. A sample post is never listed.
const SITE = 'https://zuacaldeira.com';
const LANGUAGES = ['en', 'de', 'pt'];
const PAGES = ['home', 'about', 'software', 'research', 'publications', 'blog', 'running', 'contact'];

export function sitemap(posts) {
  const pages = LANGUAGES.flatMap((lang) => PAGES.map((page) => `  <url><loc>${SITE}/${lang}/${page}</loc></url>`));
  const entries = posts
    .filter((post) => !post.sample)
    .map((post) => `  <url><loc>${SITE}/en/blog/${post.slug}</loc><lastmod>${post.date}</lastmod></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages,
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}
