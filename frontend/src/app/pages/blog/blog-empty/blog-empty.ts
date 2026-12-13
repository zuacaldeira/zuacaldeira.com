import { Component, inject } from '@angular/core';
import { BLOG_CONTENT } from '../../../content/content';
import { pagePath } from '../../../models/i18n';
import { ContentService } from '../../../services/content.service';
import { I18nService } from '../../../services/i18n.service';

/**
 * The Blog's card while there are no posts (blog-spec.md "BlogEmpty", BLOG-EMPTY-01, 02): heading,
 * one sentence, when, the papers on Publications and LinkedIn in a new tab.
 */
@Component({
  selector: 'app-blog-empty',
  templateUrl: './blog-empty.html',
  styleUrl: './blog-empty.css',
})
export class BlogEmpty {
  private readonly lang = inject(I18nService).language();
  readonly empty = inject(BLOG_CONTENT).empty[this.lang];
  readonly publications = pagePath(this.lang, 'publications');
  readonly linkedin =
    inject(ContentService).socialLinks.find((link) => link.platform === 'LinkedIn')?.url ?? '';
}
