/** The line a heading must pass to be the one being read: under the sticky header (S14). */
export const READING_LINE = 96;

/**
 * The section being read (S14 in docs/examples/blog.md): `tops` are the headings' distances below
 * the reading line (negative once passed), `atEnd` whether the page is scrolled to its end, where
 * the last section counts even if its heading never reached the line. -1 for none.
 */
export function currentSection(tops: number[], atEnd: boolean): number {
  if (atEnd) return tops.length - 1;
  let passed = -1;
  tops.forEach((top, i) => {
    if (top <= 0) passed = i;
  });
  return passed;
}
