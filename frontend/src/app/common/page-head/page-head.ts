import { Component, input } from '@angular/core';
import { PageHead as PageHeadText } from '../../content/content';

/**
 * A page's head: eyebrow, the page's one `<h1>` and the intro, on the lozenge tile. Shared by the
 * Software, Publications and Research pages, not copied (D13 in docs/examples/publications.md). What
 * a page projects into it stands beside the text from 900 px: only the Blog's tile panel does
 * (docs/examples/blog.md); nothing else since the Research wall left (D26 in docs/examples/research.md).
 */
@Component({
  selector: 'app-page-head',
  templateUrl: './page-head.html',
  styleUrl: './page-head.css',
})
export class PageHead {
  readonly head = input.required<PageHeadText>();
}
