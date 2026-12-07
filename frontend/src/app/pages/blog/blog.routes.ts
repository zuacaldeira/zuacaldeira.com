import { Routes } from '@angular/router';
// The fetched snapshot's blog.json in the build, the test text in the specs (D21 in software.md).
import blog from '@page-content/blog';
import { BLOG_CONTENT, BlogContent } from '../../content/content';
import { Blog } from './blog';

/** The Blog page with its own text, no other page's (D20 in software.md, BLOG-PAGE-07). */
export const BLOG_ROUTES: Routes = [
  {
    path: '',
    component: Blog,
    providers: [{ provide: BLOG_CONTENT, useValue: blog satisfies BlogContent }],
  },
];
