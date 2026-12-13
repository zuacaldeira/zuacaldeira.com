import { currentSection } from './current-section';

// S14 in docs/examples/blog.md: the tops are the headings' distances below the line (96 px under the
// window's top); negative means the heading has passed it.
describe('currentSection', () => {
  it('BLOG-RAIL-01: marks nothing before the first section', () => {
    expect(currentSection([400, 1200], false)).toBe(-1);
  });

  it('BLOG-RAIL-02: marks a section once its heading has passed the line', () => {
    expect(currentSection([-300, 200], false)).toBe(0);
  });

  it('BLOG-RAIL-02: a heading right on the line has passed it', () => {
    expect(currentSection([0, 200], false)).toBe(0);
  });

  it('BLOG-RAIL-03: of the headings passed, marks the last', () => {
    expect(currentSection([-900, -40, 600], false)).toBe(1);
  });

  it('BLOG-RAIL-04: at the end of the page marks the last section, even below the line', () => {
    expect(currentSection([-900, 300], true)).toBe(1);
  });

  it('BLOG-RAIL-04: with no sections marks nothing, even at the end', () => {
    expect(currentSection([], true)).toBe(-1);
  });
});
