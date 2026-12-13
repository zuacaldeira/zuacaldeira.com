import { Component, inject, input, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BLOG_CONTENT, BlogPost } from '../../../content/content';
import { pagePath } from '../../../models/i18n';
import { I18nService } from '../../../services/i18n.service';
import { PostGlyph } from '../post-glyph/post-glyph';
import { postDate } from '../post-date';

/** The panel shows the newest eleven posts at most (BLOG-TILES-03). */
const MAX_TILES = 11;

/**
 * The tile panel beside the Blog's head (blog-spec.md "PostTiles", BLOG-TILES-01 to 06): one tile
 * per post, each a link to it, and the legend; before the first post the untiled panel
 * (BLOG-EMPTY-03). `on` holds the post whose row and tile answer each other, the list's own signal (S15).
 */
@Component({
  selector: 'app-post-tiles',
  imports: [PostGlyph, RouterLink],
  templateUrl: './post-tiles.html',
  styleUrl: './post-tiles.css',
})
export class PostTiles {
  private readonly lang = inject(I18nService).language();
  private readonly content = inject(BLOG_CONTENT);
  readonly on = input.required<WritableSignal<string | null>>();
  readonly empty = this.content.empty[this.lang];
  readonly posts = this.content.posts[this.lang];
  readonly items = this.posts.items;
  readonly tiles = this.items.slice(0, MAX_TILES);
  readonly panelLabel = (this.items.length === 1 ? this.posts.panelOne : this.posts.panelMany).replace(
    '{n}',
    String(this.items.length),
  );
  /** The "next" tile, then five ghosts: the panel before the first post (BLOG-EMPTY-03). */
  readonly untiled = [0, 1, 2, 3, 4, 5];

  date(post: BlogPost): string {
    return postDate(post.date, this.lang);
  }

  href(post: BlogPost): string {
    return `${pagePath(this.lang, 'blog')}/${post.slug}`;
  }
}
