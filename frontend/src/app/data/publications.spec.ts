import { PUBLICATIONS } from './publications';

// SHELL-18: each page's data lives beside its page, out of the shell's first load.
describe('publications', () => {
  describe('publications', () => {
    it('should have at least 1 publication', () => {
      expect(PUBLICATIONS.length).toBeGreaterThanOrEqual(1);
    });

    it('should have non-empty titles, authors, venues, and abstracts', () => {
      for (const pub of PUBLICATIONS) {
        expect(pub.title).toBeTruthy();
        expect(pub.authors.length).toBeGreaterThan(0);
        expect(pub.venue).toBeTruthy();
        expect(pub.abstract).toBeTruthy();
      }
    });

    it('should have valid years', () => {
      for (const pub of PUBLICATIONS) {
        expect(pub.year).toBeGreaterThanOrEqual(2000);
        expect(pub.year).toBeLessThanOrEqual(new Date().getFullYear());
      }
    });

    // A self-hosted URL must be root-absolute. Relative to /home/ it would resolve
    // to /home/assets/..., which the server answers with the SPA shell — a 200 of
    // text/html where a PDF was expected, so the failure is silent.
    it('should reference self-hosted PDFs from the site root', () => {
      for (const pub of PUBLICATIONS) {
        if (pub.url && !/^https?:\/\//.test(pub.url)) {
          expect(pub.url, `${pub.title} should start with /assets/`).toMatch(/^\/assets\//);
        }
      }
    });
  });
});
