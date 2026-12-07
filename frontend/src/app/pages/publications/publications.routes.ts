import { Routes } from '@angular/router';
// The fetched snapshot's publications.json in the build, the test text in the specs (D21 in software.md).
import publications from '@page-content/publications';
import { PUBLICATIONS_CONTENT, PublicationsContent } from '../../content/content';
import { Publications } from './publications';

/** The Publications page with its own text, no other page's (D20 in software.md, WR-PAGE-10). */
export const PUBLICATIONS_ROUTES: Routes = [
  {
    path: '',
    component: Publications,
    providers: [{ provide: PUBLICATIONS_CONTENT, useValue: publications satisfies PublicationsContent }],
  },
];
