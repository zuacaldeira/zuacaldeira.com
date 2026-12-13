import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PostGlyph } from '../post-glyph/post-glyph';
import { BLOG_CONTENT, BlogPost } from '../../../content/content';
import { pagePath } from '../../../models/i18n';
import { I18nService } from '../../../services/i18n.service';
import { postDate } from '../post-date';
import { currentSection, READING_LINE } from './current-section';

const SITE_URL = 'https://zuacaldeira.com';

/**
 * A post's page (docs/examples/blog.md, slice 3; blog-spec.md "PostPage"): the head on the lozenge
 * tile, the text with its sections in a rail from 900 px, and the end (LinkedIn, the older and the
 * newer post, all posts). One page per language, the text English, canonical to the English page.
 */
@Component({
  selector: 'app-post-page',
  imports: [PostGlyph, RouterLink],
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
  /** The section being read, marked in the rail (S14); none until the browser has scrolled. */
  readonly current = signal(-1);

  constructor() {
    if (!this.post) return;
    inject(Title).setTitle(`${this.post.title} — Alexandre Zua Caldeira`);
    // One text for search engines: the English page (BLOG-POST-03, default (b) of blog-spec.md).
    const document = inject(DOCUMENT);
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = `${SITE_URL}/en/blog/${this.post.slug}`;
    document.head.appendChild(link);
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => link.remove());
    if (this.sections.length) this.followReading(inject(ElementRef).nativeElement, destroyRef);
  }

  /** In the browser only: on scroll, once a frame, the rail marks the section being read (S14). */
  private followReading(host: HTMLElement, destroyRef: DestroyRef): void {
    afterNextRender(() => {
      const view = host.ownerDocument.defaultView!;
      let frame = 0;
      const mark = () => {
        frame = 0;
        const tops = [...host.querySelectorAll('article h2')].map(
          (h2) => h2.getBoundingClientRect().top - READING_LINE,
        );
        const root = host.ownerDocument.documentElement;
        const atEnd = view.scrollY > 0 && view.innerHeight + view.scrollY >= root.scrollHeight - 2;
        this.current.set(currentSection(tops, atEnd));
      };
      const onScroll = () => {
        if (!frame) frame = view.requestAnimationFrame(mark);
      };
      view.addEventListener('scroll', onScroll, { passive: true });
      mark();
      destroyRef.onDestroy(() => {
        view.removeEventListener('scroll', onScroll);
        if (frame) view.cancelAnimationFrame(frame);
      });
    });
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
