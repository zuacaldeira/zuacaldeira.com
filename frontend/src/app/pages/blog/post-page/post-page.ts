import { Component, DestroyRef, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostGlyph } from '../post-glyph/post-glyph';
import { BLOG_CONTENT, BlogPost } from '../../../content/content';
import { pagePath } from '../../../models/i18n';
import { I18nService } from '../../../services/i18n.service';
import { postDate } from '../post-date';
import { PostBody } from './post-body/post-body';
import { PostRail } from './post-rail/post-rail';

const SITE_URL = 'https://zuacaldeira.com';

/**
 * A post's page (docs/examples/blog.md, slice 3; blog-spec.md "PostPage"): the head on the lozenge
 * tile, the text (PostBody) with its sections in a rail from 900 px (PostRail), and the end (LinkedIn, the older and the
 * newer post, all posts). One page per language, the text English, canonical to the English page.
 */
@Component({
  selector: 'app-post-page',
  imports: [PostBody, PostGlyph, PostRail, RouterLink],
  templateUrl: './post-page.html',
  styleUrl: './post-page.css',
})
export class PostPage {
  private readonly lang = inject(I18nService).language();
  private readonly content = inject(BLOG_CONTENT);
  private readonly posts = this.content.posts[this.lang];
  /** The Blog's heading, the title of the card to all posts. */
  readonly heading = this.content.head[this.lang].heading;
  private readonly slug = inject(ActivatedRoute).snapshot.paramMap.get('slug');
  private readonly index = this.posts.items.findIndex((p) => p.slug === this.slug);
  readonly labels = this.posts;
  readonly post: BlogPost | undefined = this.posts.items[this.index];
  /** The list is newest first: the newer post stands before, the older after. */
  readonly newer: BlogPost | undefined = this.index > 0 ? this.posts.items[this.index - 1] : undefined;
  readonly older: BlogPost | undefined = this.posts.items[this.index + 1];
  readonly englishPage = this.lang === 'en';
  readonly blog = pagePath(this.lang, 'blog');
  readonly sections = (this.post?.body ?? []).flatMap((b) => (b.type === 'h2' ? [b] : []));

  constructor() {
    if (!this.post) return;
    inject(Title).setTitle(`${this.post.title} — Alexandre Zua Caldeira`);
    // One text for search engines: the English page (BLOG-POST-03, default (b) of blog-spec.md).
    const document = inject(DOCUMENT);
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = `${SITE_URL}/en/blog/${this.post.slug}`;
    document.head.appendChild(link);
    inject(DestroyRef).onDestroy(() => link.remove());
  }


  date(post: BlogPost, form: 'short' | 'long' = 'short'): string {
    return postDate(post.date, this.lang, form);
  }

  minutes(post: BlogPost): string {
    return this.posts.minutes.replace('{n}', String(post.minutes));
  }

  href(post: BlogPost): string {
    return `${this.blog}/${post.slug}`;
  }
}
