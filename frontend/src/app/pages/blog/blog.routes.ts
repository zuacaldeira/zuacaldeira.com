import { Routes } from '@angular/router';
// The fetched snapshot's blog.json in the build, the test text in the specs (D21 in software.md).
import blog from '@page-content/blog';
import { BLOG_CONTENT, BlogContent } from '../../content/content';
import { Blog } from './blog';
import { PostPage } from './post-page/post-page';

// A JSON import reads a post's topic as a string; the API and its seed test hold it to learn | lab.
const providers = [{ provide: BLOG_CONTENT, useValue: blog as BlogContent }];

/**
 * The Blog page and a post's page, `/l/blog/<slug>` (slice 3), with the Blog's own text, no other
 * page's (D20 in software.md, BLOG-PAGE-07).
 */
export const BLOG_ROUTES: Routes = [
  { path: '', component: Blog, providers },
  { path: ':slug', component: PostPage, providers },
];
