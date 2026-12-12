import { postDate } from './post-date';

describe('postDate', () => {
  it('BLOG-LIST-02: writes a post date short, in the page language, never as ISO', () => {
    expect(['en', 'de', 'pt'].map((lang) => postDate('2027-01-08', lang as 'en' | 'de' | 'pt'))).toEqual([
      '8 Jan 2027',
      '8. Jan. 2027',
      '8 jan. 2027',
    ]);
  });

  it('BLOG-LIST-02: December in every language', () => {
    expect(['en', 'de', 'pt'].map((lang) => postDate('2026-12-11', lang as 'en' | 'de' | 'pt'))).toEqual([
      '11 Dec 2026',
      '11. Dez. 2026',
      '11 dez. 2026',
    ]);
  });

  it('BLOG-POST-05: writes it long on a post page', () => {
    expect(['en', 'de', 'pt'].map((lang) => postDate('2026-12-11', lang as 'en' | 'de' | 'pt', 'long'))).toEqual([
      '11 December 2026',
      '11. Dezember 2026',
      '11 de dezembro de 2026',
    ]);
  });
});
