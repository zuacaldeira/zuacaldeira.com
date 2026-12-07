import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { PUBLICATIONS_CONTENT } from '../../content/content';
import { I18nService } from '../../services/i18n.service';
import { PageHead } from '../../common/page-head/page-head';
import { TextRows } from './text-rows/text-rows';

/** The Publications page (docs/examples/publications.md; build spec docs/mockups/publications/publications-spec.md). */
@Component({
  selector: 'app-publications',
  imports: [PageHead, TextRows],
  template: '<app-page-head [head]="head" /><app-text-rows />',
})
export class Publications {
  private readonly lang = inject(I18nService).language();
  readonly head = inject(PUBLICATIONS_CONTENT).head[this.lang];

  constructor() {
    // The name is not translated, so it stays here, not in the content (D11).
    inject(Title).setTitle(`Alexandre Zua Caldeira — ${this.head.heading}`);
  }
}
