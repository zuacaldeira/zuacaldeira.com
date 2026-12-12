import { Component, input } from '@angular/core';

/**
 * A post's glyph (blog-spec.md "The tile panel"): learning = an outlined lozenge holding the
 * lattice, lab = a filled one holding a trace, next = a dashed one with a plus. Always a picture:
 * the words stand beside it or in the tile's name. Styled by blog.css (`.glyph--*`).
 */
@Component({
  selector: 'app-post-glyph',
  template: `
    <svg class="glyph glyph--{{ kind() }}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path class="glyph__lz" d="M24 3 45 24 24 45 3 24z" />
      @switch (kind()) {
        @case ('learn') {
          <line x1="24" y1="14" x2="16" y2="24" />
          <line x1="24" y1="14" x2="32" y2="24" />
          <line x1="16" y1="24" x2="24" y2="34" />
          <line x1="32" y1="24" x2="24" y2="34" />
          <circle class="glyph__top" cx="24" cy="14" r="3" />
          <circle cx="16" cy="24" r="2.6" />
          <circle cx="32" cy="24" r="2.6" />
          <circle cx="24" cy="34" r="2.6" />
        }
        @case ('lab') {
          <polyline points="13,27 19,27 22,19 27,31 30,24 35,24" />
          <circle cx="35" cy="24" r="2.8" />
        }
        @default {
          <line x1="24" y1="17" x2="24" y2="31" />
          <line x1="17" y1="24" x2="31" y2="24" />
        }
      }
    </svg>
  `,
  styleUrl: './post-glyph.css',
})
export class PostGlyph {
  readonly kind = input.required<'learn' | 'lab' | 'next'>();
}
