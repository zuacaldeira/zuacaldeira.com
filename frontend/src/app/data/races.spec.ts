import { RACES } from './races';

// SHELL-18: each page's data lives beside its page, out of the shell's first load.
describe('races', () => {
  describe('races', () => {
    it('should have at least 1 race', () => {
      expect(RACES.length).toBeGreaterThanOrEqual(1);
    });

    it('should have non-empty names, dates, distances, and locations', () => {
      for (const race of RACES) {
        expect(race.name).toBeTruthy();
        expect(race.date).toBeTruthy();
        expect(race.distance).toBeTruthy();
        expect(race.location).toBeTruthy();
      }
    });

    it('should have valid ISO date strings', () => {
      for (const race of RACES) {
        expect(race.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    });

    it('should have results only for completed races', () => {
      for (const race of RACES) {
        if (race.upcoming) {
          expect(race.result).toBeUndefined();
        } else {
          expect(race.result).toBeTruthy();
        }
      }
    });
  });
});
