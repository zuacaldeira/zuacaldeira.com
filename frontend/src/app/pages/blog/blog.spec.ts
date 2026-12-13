import { provideTestContent } from '../../content/content.testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Blog } from './blog';
import { BLOG_CONTENT, BlogPost } from '../../content/content';
import { TEST_CONTENT } from '../../content/content.testing';
import { I18nService } from '../../services/i18n.service';

describe('Blog', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTestContent(), provideRouter([])] });
  });

  const render = (lang: 'en' | 'de' | 'pt') => {
    TestBed.inject(I18nService).setLanguage(lang);
    const fixture = TestBed.createComponent(Blog);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const texts = (root: Element, selector: string) =>
    [...root.querySelectorAll(selector)].map((el) => el.textContent?.replace(/\s+/g, ' ').trim());

  it('BLOG-PAGE-02: titles the page with the full name and its heading', () => {
    render('de');
    expect(TestBed.inject(Title).getTitle()).toBe('Alexandre Zua Caldeira — blog heading de');
  });

  it('BLOG-HEAD-02: opens with the eyebrow, the one <h1> and the intro in the page language', () => {
    const page = render('de');
    expect(texts(page, '.page-head__eyebrow')).toEqual(['blog eyebrow de']);
    expect(texts(page, 'h1')).toEqual(['blog heading de']);
    expect(texts(page, '.page-head__intro')).toEqual(['blog intro de']);
  });

  it('BLOG-EMPTY-01: with no posts shows the empty card in the page language', () => {
    const card = render('pt').querySelector('section.blog-empty')!;
    expect(texts(card, 'h2')).toEqual(['empty heading pt']);
    expect(texts(card, 'p')).toEqual(['empty text pt', 'empty when pt']);
  });

  it('BLOG-EMPTY-02: leads to Publications in this tab and to LinkedIn in a new tab that it names', () => {
    const links = [...render('de').querySelectorAll('section.blog-empty a')];
    expect(
      links.map((a) => ({
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
        rel: a.getAttribute('rel'),
        text: a.textContent?.replace(/\s+/g, ' ').trim(),
        hidden: texts(a, '[aria-hidden="true"]'),
      })),
    ).toEqual([
      { href: '/de/publications', target: null, rel: null, text: 'empty papers de', hidden: [] },
      {
        href: 'https://linkedin.com/in/zuacaldeira',
        target: '_blank',
        rel: 'noopener noreferrer',
        text: 'empty follow de ↗ (empty new tab de)',
        hidden: ['↗'],
      },
    ]);
  });

  it('BLOG-EMPTY-03: draws the untiled panel as a picture, six tiles, with its legend in words', () => {
    const page = render('en');
    const panel = page.querySelector('.post-tiles')!;
    expect(panel.getAttribute('aria-hidden')).toBe('true');
    expect(panel.querySelectorAll('.post-tile')).toHaveLength(6);
    expect(texts(page, '.post-tiles__legend')).toEqual(['empty tiles en']);
  });

  describe('with posts (slice 2)', () => {
    const post = (n: number, extra: Partial<BlogPost> = {}): BlogPost => ({
      slug: `post-${n}`,
      date: `2027-01-${String(n).padStart(2, '0')}`,
      topic: n % 2 ? 'lab' : 'learn',
      title: `Title ${n}`,
      summary: `Summary ${n}.`,
      minutes: n,
      linkedin: `https://www.linkedin.com/posts/post-${n}`,
      body: [],
      ...extra,
    });
    const withPosts = (items: BlogPost[]) => {
      const posts = Object.fromEntries(
        Object.entries(TEST_CONTENT.blog.posts).map(([lang, labels]) => [lang, { ...labels, items }]),
      );
      TestBed.overrideProvider(BLOG_CONTENT, { useValue: { ...TEST_CONTENT.blog, posts } });
    };
    const rows = (page: HTMLElement) => [...page.querySelectorAll('section.post-rows li.post')];

    it('BLOG-LIST-01: lists the posts newest first under a hidden heading, and shows no empty card', () => {
      withPosts([post(8), post(1)]);
      const page = render('en');
      expect(rows(page).map((row) => texts(row, 'h3'))).toEqual([['Title 8'], ['Title 1']]);
      expect(texts(page, 'section.post-rows h2.visually-hidden')).toEqual(['blog heading en']);
      expect(page.querySelector('section.blog-empty')).toBeNull();
    });

    it('BLOG-LIST-02, 03: dates each row in the page language and names its topic in words', () => {
      withPosts([post(8, { topic: 'lab' }), post(2, { topic: 'learn' })]);
      const [lab, learn] = rows(render('de'));
      expect(lab.querySelector('time')!.getAttribute('datetime')).toBe('2027-01-08');
      expect(texts(lab, 'time')).toEqual(['8. Jan. 2027']);
      expect(texts(lab, '.post__topic')).toEqual(['lab de']);
      expect(texts(learn, '.post__topic')).toEqual(['learn de']);
      expect(lab.querySelector('.post__topic svg')!.getAttribute('aria-hidden')).toBe('true');
    });

    it('BLOG-LIST-04: shows the title and the summary, marked English on de and pt only', () => {
      withPosts([post(3)]);
      const [row] = rows(render('pt'));
      expect(texts(row, 'h3.post__title')).toEqual(['Title 3']);
      expect(texts(row, 'p.post__summary')).toEqual(['Summary 3.']);
      expect(row.querySelector('h3')!.getAttribute('lang')).toBe('en');
      expect(row.querySelector('.post__summary')!.getAttribute('lang')).toBe('en');
    });

    it('BLOG-LIST-04: on the English page the title has no lang of its own', () => {
      withPosts([post(3)]);
      const [row] = rows(render('en'));
      expect(row.querySelector('h3')!.getAttribute('lang')).toBeNull();
    });

    it('BLOG-LIST-05: says the reading time, and on de and pt that the post is English', () => {
      withPosts([post(7)]);
      expect(texts(rows(render('de'))[0], '.post__mins')).toEqual(['7 min de']);
      expect(texts(rows(render('de'))[0], '.post__lang')).toEqual(['in English de']);
    });

    it('BLOG-LIST-05: the English page has no language line', () => {
      withPosts([post(7)]);
      expect(rows(render('en'))[0].querySelector('.post__lang')).toBeNull();
    });

    it('BLOG-LIST-06: links LinkedIn in a new tab and says so in the page language', () => {
      withPosts([post(5)]);
      const links = [...rows(render('pt'))[0].querySelectorAll('a.post__linkedin')];
      expect(
        links.map((a) => ({
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel'),
          text: a.textContent?.replace(/\s+/g, ' ').trim(),
          hidden: texts(a, '[aria-hidden="true"]'),
        })),
      ).toEqual([
        {
          href: 'https://www.linkedin.com/posts/post-5',
          target: '_blank',
          rel: 'noopener noreferrer',
          text: 'linkedin pt ↗ (new tab pt)',
          hidden: ['↗'],
        },
      ]);
    });

    it('BLOG-LIST-07: a post without LinkedIn has no LinkedIn link, only its title', () => {
      withPosts([post(5, { linkedin: null })]);
      expect(rows(render('en'))[0].querySelectorAll('a')).toHaveLength(1);
      expect(rows(render('en'))[0].querySelector('.post__linkedin')).toBeNull();
    });

    it('BLOG-LIST-11: the title is the link to its post, in the page language', () => {
      withPosts([post(5)]);
      const title = rows(render('pt'))[0].querySelector('h3.post__title a')!;
      expect(title.getAttribute('href')).toBe('/pt/blog/post-5');
      expect(title.textContent?.trim()).toBe('Title 5');
    });

    it('BLOG-TILES-06: a tile is the link to its post, named by title and date', () => {
      withPosts([post(5)]);
      const tile = render('de').querySelector('ul.post-tiles li a')!;
      expect(tile.getAttribute('href')).toBe('/de/blog/post-5');
      expect(tile.getAttribute('aria-label')).toBe('Title 5 (5. Jan. 2027)');
    });

    it('BLOG-SAMPLE-01, 02: tags the sample post in the page language, and no other', () => {
      withPosts([post(4), post(3, { sample: true })]);
      const [real, sample] = rows(render('de'));
      expect(texts(sample, '.post__sample')).toEqual(['sample de']);
      expect(real.querySelector('.post__sample')).toBeNull();
    });

    it('BLOG-TILES-01, 02: one tile per post named by title and date, then the hidden next tile', () => {
      withPosts([post(8, { topic: 'lab' }), post(2, { topic: 'learn' })]);
      const page = render('en');
      const panel = page.querySelector('ul.post-tiles')!;
      expect(panel.getAttribute('aria-label')).toBe('2 posts en');
      expect(panel.getAttribute('aria-hidden')).toBeNull();
      const tiles = [...panel.querySelectorAll('li')];
      expect(tiles.map((li) => li.querySelector('a')?.getAttribute('aria-label') ?? null)).toEqual([
        'Title 8 (8 Jan 2027)',
        'Title 2 (2 Jan 2027)',
        null,
      ]);
      expect(tiles.map((li) => li.className.match(/post-tile--(\w+)/)?.[1])).toEqual(['lab', 'learn', 'next']);
      expect(tiles[2].getAttribute('aria-hidden')).toBe('true');
      expect(page.querySelectorAll('.post-tile--ghost')).toHaveLength(0);
    });

    it('BLOG-TILES-03: shows the newest eleven tiles at most, and every post in the list', () => {
      withPosts(Array.from({ length: 12 }, (_, i) => post(12 - i)));
      const page = render('en');
      expect(page.querySelectorAll('ul.post-tiles li a')).toHaveLength(11);
      expect(page.querySelector('ul.post-tiles [aria-label^="Title 1 ("]')).toBeNull();
      expect(rows(page)).toHaveLength(12);
    });

    it('BLOG-TILES-04: the legend says one post in the singular, then the two topics in words', () => {
      withPosts([post(1)]);
      expect(texts(render('pt'), '.post-tiles__legend-item')).toEqual(['1 post pt', 'learn pt', 'lab pt']);
    });

    // Slice 5 (S15 in docs/examples/blog.md): a row and its tile answer each other.
    describe('the row and its tile', () => {
      const on = (page: HTMLElement) => ({
        rows: rows(page).map((row) => row.classList.contains('is-on')),
        tiles: [...page.querySelectorAll('li.post-tile:not(.post-tile--next)')].map((tile) =>
          tile.classList.contains('is-on'),
        ),
      });
      const fire = (el: Element, type: string) => el.dispatchEvent(new Event(type, { bubbles: true }));
      const settled = (page: HTMLElement) => {
        TestBed.tick();
        return on(page);
      };

      it('BLOG-WASH-01: pointing at a row washes it and lifts its tile, no other', () => {
        withPosts([post(8), post(1)]);
        const page = render('en');
        fire(rows(page)[1], 'pointerenter');
        expect(settled(page)).toEqual({ rows: [false, true], tiles: [false, true] });
      });

      it('BLOG-WASH-02: pointing at a tile washes its row', () => {
        withPosts([post(8), post(1)]);
        const page = render('en');
        fire(page.querySelectorAll('li.post-tile')[0], 'pointerenter');
        expect(settled(page)).toEqual({ rows: [true, false], tiles: [true, false] });
      });

      it('BLOG-WASH-03: focus does the same, for the keyboard', () => {
        withPosts([post(8), post(1)]);
        const page = render('en');
        fire(rows(page)[1].querySelector('h3 a')!, 'focusin');
        expect(settled(page)).toEqual({ rows: [false, true], tiles: [false, true] });
        fire(rows(page)[1].querySelector('h3 a')!, 'focusout');
        fire(page.querySelector('a.post-tile__face')!, 'focusin');
        expect(settled(page)).toEqual({ rows: [true, false], tiles: [true, false] });
      });

      it('BLOG-WASH-04: leaving undoes it, by pointer or by focus', () => {
        withPosts([post(8), post(1)]);
        const page = render('en');
        fire(rows(page)[0], 'pointerenter');
        fire(rows(page)[0], 'pointerleave');
        expect(settled(page)).toEqual({ rows: [false, false], tiles: [false, false] });
        fire(page.querySelector('a.post-tile__face')!, 'focusin');
        fire(page.querySelector('a.post-tile__face')!, 'focusout');
        expect(settled(page)).toEqual({ rows: [false, false], tiles: [false, false] });
      });
    });
  });
});
