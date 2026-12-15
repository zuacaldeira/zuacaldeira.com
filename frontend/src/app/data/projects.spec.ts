import { PROJECTS } from './projects';

// SHELL-18: each page's data lives beside its page, out of the shell's first load.
describe('projects', () => {
  describe('projects', () => {
    it('should have 4 projects', () => {
      expect(PROJECTS).toHaveLength(4);
    });

    it('should have non-empty titles, descriptions, and tags', () => {
      for (const project of PROJECTS) {
        expect(project.title).toBeTruthy();
        expect(project.description).toBeTruthy();
        expect(project.tags.length).toBeGreaterThan(0);
      }
    });

    it('should have valid URLs where provided', () => {
      for (const project of PROJECTS) {
        if (project.repoUrl) {
          expect(project.repoUrl).toMatch(/^https:\/\//);
        }
        if (project.liveUrl) {
          expect(project.liveUrl).toMatch(/^https:\/\//);
        }
      }
    });
  });
});
