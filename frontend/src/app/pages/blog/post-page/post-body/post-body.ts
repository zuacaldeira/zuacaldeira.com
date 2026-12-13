import { Component, input } from '@angular/core';
import { PostBlock } from '../../../../content/content';

/**
 * A post's text, block by block, rendered as text (S5, S8 in docs/examples/blog.md): paragraphs,
 * sections, quotes, code and figures. English; marked so on the de and pt pages.
 */
@Component({
  selector: 'app-post-body',
  templateUrl: './post-body.html',
  styleUrl: './post-body.css',
})
export class PostBody {
  readonly blocks = input.required<readonly PostBlock[]>();
  readonly englishPage = input.required<boolean>();
}
