import { RenderMode, ServerRoute } from '@angular/ssr';
// The fetched snapshot's blog.json: every post gets a page in every language (BLOG-POST-01).
import blog from '@page-content/blog';
import { LANGUAGES } from './models/i18n';
import { postParams } from './pages/blog/post-params';

export const serverRoutes: ServerRoute[] = [
  ...LANGUAGES.map(
    (lang): ServerRoute => ({
      path: `${lang}/blog/:slug`,
      renderMode: RenderMode.Prerender,
      getPrerenderParams: async () => postParams(blog),
    }),
  ),
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
