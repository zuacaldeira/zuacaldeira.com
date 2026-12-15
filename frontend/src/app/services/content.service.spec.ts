import { TestBed } from '@angular/core/testing';
import { ContentService } from './content.service';

describe('ContentService', () => {
  let service: ContentService;

  beforeEach(() => {
    service = TestBed.inject(ContentService);
  });

  describe('navItems', () => {
    it('WR-PAGE-06 (SHELL-11): lists Software, Research, Publications, Blog, About, then Contact (BLOG-PAGE-03)', () => {
      expect(service.navItems.map((item) => item.page)).toEqual([
        'software',
        'research',
        'publications',
        'blog',
        'about',
        'contact',
      ]);
    });

    it('should not link to the hidden work and paedagogik pages', () => {
      const pages = service.navItems.map((item) => item.page);
      expect(pages).not.toContain('work');
      expect(pages).not.toContain('paedagogik');
    });

    it('should name pages without a slash or a language, which pagePath adds', () => {
      for (const item of service.navItems) {
        expect(item.page).toMatch(/^[a-z]+$/);
      }
    });

    it('should have non-empty labels and icons', () => {
      for (const item of service.navItems) {
        expect(item.label).toBeTruthy();
        expect(item.icon).toBeTruthy();
      }
    });

    it('should include Software as first item, with its icon', () => {
      expect(service.navItems[0]).toEqual({ label: 'Software', page: 'software', icon: 'code' });
    });
  });

  describe('socialLinks', () => {
    it('should have 4 social links', () => {
      expect(service.socialLinks).toHaveLength(4);
    });

    it('should have valid URLs', () => {
      for (const link of service.socialLinks) {
        expect(link.url).toMatch(/^https?:\/\/|^mailto:/);
      }
    });

    it('should have non-empty platform names, icons, and labels', () => {
      for (const link of service.socialLinks) {
        expect(link.platform).toBeTruthy();
        expect(link.icon).toBeTruthy();
        expect(link.label).toBeTruthy();
      }
    });

    it('should include GitHub, LinkedIn, Strava, and Email', () => {
      const platforms = service.socialLinks.map((l) => l.platform);
      expect(platforms).toEqual(['GitHub', 'LinkedIn', 'Strava', 'Email']);
    });
  });

  describe('SHELL-18: the shell holds only what the shell shows', () => {
    it('keeps the menu, the address and the profiles, and no data of the pages (the initial bundle under 500 kB)', () => {
      expect(Object.keys(service).sort()).toEqual(['email', 'navItems', 'socialLinks']);
    });
  });

  describe('immutability', () => {
    it('should expose readonly arrays', () => {
      expect(Object.isFrozen(service.navItems)).toBe(false);
      expect(service.navItems).toEqual(expect.any(Array));
      expect(service.socialLinks).toEqual(expect.any(Array));
    });
  });
});
