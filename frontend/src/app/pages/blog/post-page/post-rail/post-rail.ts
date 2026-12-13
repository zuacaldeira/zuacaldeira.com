import { afterNextRender, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { PostBlock } from '../../../../content/content';
import { currentSection, READING_LINE } from '../current-section';

type Section = Extract<PostBlock, { type: 'h2' }>;

/**
 * The rail of a post's sections (BLOG-POST-08), shown from 900 px. In the browser it follows the
 * reader: on scroll, once a frame, the section being read is marked (S14 in docs/examples/blog.md).
 * The prerendered page marks nothing (BLOG-RAIL-06).
 */
@Component({
  selector: 'app-post-rail',
  templateUrl: './post-rail.html',
  styleUrl: './post-rail.css',
})
export class PostRail {
  readonly sections = input.required<readonly Section[]>();
  readonly label = input.required<string>();
  /** The section being read; none until the browser has looked. */
  readonly current = signal(-1);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = document.defaultView!;
      let frame = 0;
      const mark = () => {
        frame = 0;
        const tops = this.sections().map(
          (s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) - READING_LINE,
        );
        const root = document.documentElement;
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
}
