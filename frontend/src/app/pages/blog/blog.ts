import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BLOG_CONTENT } from '../../content/content';
import { pagePath } from '../../models/i18n';
import { ContentService } from '../../services/content.service';
import { I18nService } from '../../services/i18n.service';
import { PageHead } from '../../common/page-head/page-head';

/**
 * The Blog page (docs/examples/blog.md; build spec docs/mockups/blog/blog-spec.md, option A).
 * Slice 1: no posts yet, so the head's tile panel waits untiled and the empty card follows it.
 */
@Component({
  selector: 'app-blog',
  imports: [PageHead],
  templateUrl: './blog.html',
  styleUrl: './blog.css',
})
export class Blog {
  private readonly lang = inject(I18nService).language();
  private readonly content = inject(BLOG_CONTENT);
  readonly head = this.content.head[this.lang];
  readonly empty = this.content.empty[this.lang];
  readonly publications = pagePath(this.lang, 'publications');
  readonly linkedin =
    inject(ContentService).socialLinks.find((link) => link.platform === 'LinkedIn')?.url ?? '';
  /** The "next" tile, then five ghosts: the panel before the first post (BLOG-EMPTY-03). */
  readonly tiles = [0, 1, 2, 3, 4, 5];

  constructor() {
    // The name is not translated, so it stays here, not in the content (D11 in publications.md).
    inject(Title).setTitle(`Alexandre Zua Caldeira — ${this.head.heading}`);
  }
}
