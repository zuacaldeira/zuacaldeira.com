import { FACHARBEITEN, PRAESENTATIONEN } from './paedagogik';

// SHELL-18: each page's data lives beside its page, out of the shell's first load.
describe('paedagogik', () => {
  describe('facharbeiten', () => {
    it('should have at least 1 facharbeit', () => {
      expect(FACHARBEITEN.length).toBeGreaterThanOrEqual(1);
    });

    it('should have non-empty titles, subjects, and descriptions', () => {
      for (const fa of FACHARBEITEN) {
        expect(fa.title).toBeTruthy();
        expect(fa.subject).toBeTruthy();
        expect(fa.description).toBeTruthy();
      }
    });

    it('should have PDF URLs pointing to assets directory', () => {
      for (const fa of FACHARBEITEN) {
        if (fa.pdfUrl) {
          expect(fa.pdfUrl).toMatch(/^\/assets\/pdfs\//);
        }
      }
    });
  });

  describe('praesentationen', () => {
    it('should be an array', () => {
      expect(Array.isArray(PRAESENTATIONEN)).toBe(true);
    });
  });
});
