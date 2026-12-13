import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostGlyph } from './post-glyph/post-glyph';
import { PostTiles } from './post-tiles/post-tiles';
import { BlogEmpty } from './blog-empty/blog-empty';
import { Title } from '@angular/platform-browser';
import { BLOG_CONTENT, BlogPost } from '../../content/content';
import { pagePath } from '../../models/i18n';
import { I18nService } from '../../services/i18n.service';
import { PageHead } from '../../common/page-head/page-head';
import { postDate } from './post-date';

/**
 * The Blog page (docs/examples/blog.md; build spec docs/mockups/blog/blog-spec.md, option A).
 * With posts: one tile per post beside the head (PostTiles) and one row per post under it (slice 2);
 * without: the untiled panel and the empty card (BlogEmpty, slice 1). Titles and tiles link to the post's page (slice 3).
 */
@Component({
  selector: 'app-blog',
  imports: [BlogEmpty, PageHead, PostGlyph, PostTiles, RouterLink],
  templateUrl: './blog.html',
  styleUrl: './blog.css',
})
export class Blog {
  private readonly lang = inject(I18nService).language();
  private readonly content = inject(BLOG_CONTENT);
  readonly head = this.content.head[this.lang];
  readonly posts = this.content.posts[this.lang];
  readonly items = this.posts.items;
  readonly englishPage = this.lang === 'en';
  /** The post whose row and tile answer each other, by pointer or focus (S15); none at rest. */
  readonly on = signal<string | null>(null);

  constructor() {
    // The name is not translated, so it stays here, not in the content (D11 in publications.md).
    inject(Title).setTitle(`Alexandre Zua Caldeira — ${this.head.heading}`);
  }

  date(post: BlogPost): string {
    return postDate(post.date, this.lang);
  }

  href(post: BlogPost): string {
    return `${pagePath(this.lang, 'blog')}/${post.slug}`;
  }

  minutes(post: BlogPost): string {
    return this.posts.minutes.replace('{n}', String(post.minutes));
  }
}
