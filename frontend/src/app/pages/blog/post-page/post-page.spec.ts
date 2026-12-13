import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BLOG_CONTENT, BlogPost } from '../../../content/content';
import { provideTestContent, TEST_CONTENT } from '../../../content/content.testing';
import { I18nService } from '../../../services/i18n.service';
import { PostPage } from './post-page';

const post = (n: number, extra: Partial<BlogPost> = {}): BlogPost => ({
  slug: `post-${n}`,
  date: `2027-01-0${n}`,
  topic: 'lab',
  title: `Title ${n}`,
  summary: `Summary ${n}.`,
  minutes: n,
  linkedin: `https://www.linkedin.com/posts/post-${n}`,
  body: [
    { type: 'p', text: `Opening ${n}.` },
    { type: 'h2', id: 'first', text: 'First' },
    { type: 'p', text: 'One.' },
    { type: 'h2', id: 'second', text: 'Second' },
  ],
  ...extra,
});

describe('PostPage', () => {
  const setUp = (items: BlogPost[], slug: string) => {
    const posts = Object.fromEntries(
      Object.entries(TEST_CONTENT.blog.posts).map(([lang, labels]) => [lang, { ...labels, items }]),
    );
    TestBed.configureTestingModule({
      providers: [
        provideTestContent(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ slug }) } } },
      ],
    });
    TestBed.overrideProvider(BLOG_CONTENT, { useValue: { ...TEST_CONTENT.blog, posts } });
  };
  const render = (lang: 'en' | 'de' | 'pt') => {
    TestBed.inject(I18nService).setLanguage(lang);
    const fixture = TestBed.createComponent(PostPage);
    fixture.detectChanges();
    return { page: fixture.nativeElement as HTMLElement, fixture };
  };
  const texts = (root: Element, selector: string) =>
    [...root.querySelectorAll(selector)].map((el) => el.textContent?.replace(/\s+/g, ' ').trim());

  it('BLOG-POST-02: names the tab after the post', () => {
    setUp([post(3)], 'post-3');
    render('de');
    expect(TestBed.inject(Title).getTitle()).toBe('Title 3 — Alexandre Zua Caldeira');
  });

  it('BLOG-POST-05: opens with the way back, the long date, the topic, the reading time', () => {
    setUp([post(3, { sample: true })], 'post-3');
    const head = render('de').page.querySelector('header.post-page__head')!;
    const back = head.querySelector('a.post-page__back')!;
    expect(back.getAttribute('href')).toBe('/de/blog');
    expect(back.textContent?.replace(/\s+/g, ' ').trim()).toBe('back de');
    expect(head.querySelector('time')!.getAttribute('datetime')).toBe('2027-01-03');
    expect(texts(head, 'time')).toEqual(['3. Januar 2027']);
    expect(texts(head, '.post__topic')).toEqual(['lab de']);
    expect(texts(head, '.post-page__mins')).toEqual(['3 min de']);
    expect(texts(head, '.post__sample')).toEqual(['sample de']);
  });

  it('BLOG-POST-06: then the title, the lede, the byline; English said on de', () => {
    setUp([post(3)], 'post-3');
    const head = render('de').page.querySelector('header.post-page__head')!;
    expect(texts(head, 'h1')).toEqual(['Title 3']);
    expect(head.querySelector('h1')!.getAttribute('lang')).toBe('en');
    expect(texts(head, '.post-page__lede')).toEqual(['Summary 3.']);
    expect(texts(head, '.post-page__by')).toEqual(['by de Alexandre Zua Caldeira']);
    expect(texts(head, '.post-page__lang')).toEqual(['in English de']);
    const out = head.querySelector('a.post-page__out')!;
    expect(out.getAttribute('href')).toBe('https://www.linkedin.com/posts/post-3');
    expect(out.getAttribute('target')).toBe('_blank');
    expect(out.textContent?.replace(/\s+/g, ' ').trim()).toBe('linkedin de ↗ (new tab de)');
  });

  it('BLOG-POST-06: on the English page no lang of its own and no language line', () => {
    setUp([post(3)], 'post-3');
    const head = render('en').page.querySelector('header.post-page__head')!;
    expect(head.querySelector('h1')!.getAttribute('lang')).toBeNull();
    expect(head.querySelector('.post-page__lang')).toBeNull();
  });

  it('BLOG-POST-07: the article holds the blocks in order, headings with their ids', () => {
    setUp([post(3)], 'post-3');
    const article = render('pt').page.querySelector('article')!;
    expect(article.getAttribute('lang')).toBe('en');
    expect([...article.children].map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} ${el.textContent?.trim()}`)).toEqual([
      'p Opening 3.',
      'h2#first First',
      'p One.',
      'h2#second Second',
    ]);
  });

  it('BLOG-POST-08: the rail links each section, named in the page language', () => {
    setUp([post(3)], 'post-3');
    const rail = render('de').page.querySelector('nav.post-page__rail')!;
    expect(rail.getAttribute('aria-label')).toBe('toc de');
    expect([...rail.querySelectorAll('a')].map((a) => `${a.textContent?.trim()} → ${a.getAttribute('href')}`)).toEqual([
      'First → #first',
      'Second → #second',
    ]);
  });

  it('BLOG-POST-08: no rail for a post without sections', () => {
    setUp([post(3, { body: [{ type: 'p', text: 'Only.' }] })], 'post-3');
    expect(render('en').page.querySelector('nav.post-page__rail')).toBeNull();
  });

  describe('quotes, code and figures (slice 4)', () => {
    const withBody = (body: BlogPost['body']) => {
      setUp([post(3, { body })], 'post-3');
      return render('de').page.querySelector('article')!;
    };

    it('BLOG-BODY-01: a quote stands apart, with its source', () => {
      const article = withBody([{ type: 'quote', text: 'Said once.', source: 'Someone, 2026' }]);
      const quote = article.querySelector(':scope > figure.post-page__quote')!;
      expect(quote.querySelector('blockquote > p')!.textContent).toBe('Said once.');
      expect(quote.querySelector('figcaption')!.textContent!.trim()).toBe('Someone, 2026');
    });

    it('BLOG-BODY-01: a quote without a source has no caption', () => {
      const article = withBody([{ type: 'quote', text: 'Said once.' }]);
      expect(article.querySelector('figure.post-page__quote blockquote')).not.toBeNull();
      expect(article.querySelector('figure.post-page__quote figcaption')).toBeNull();
    });

    it('BLOG-BODY-02, P-01: code keeps its lines and its spacing exactly', () => {
      const text = 'body:\n  - p\n    - nested';
      const article = withBody([{ type: 'code', text }]);
      const code = article.querySelector(':scope > pre.post-page__code > code')!;
      expect(code.textContent).toBe(text);
    });

    it('BLOG-BODY-03: a figure shows its picture, described and sized, with its caption', () => {
      const article = withBody([
        { type: 'figure', src: '/blog/post-3/a.svg', alt: 'A sketch.', width: 640, height: 400, caption: 'The caption.' },
      ]);
      const figure = article.querySelector(':scope > figure.post-page__figure')!;
      const img = figure.querySelector('img')!;
      expect(['src', 'alt', 'width', 'height', 'loading'].map((a) => img.getAttribute(a))).toEqual([
        '/blog/post-3/a.svg',
        'A sketch.',
        '640',
        '400',
        'lazy',
      ]);
      expect(figure.querySelector('figcaption')!.textContent!.trim()).toBe('The caption.');
    });

    it('BLOG-BODY-03: a figure without a caption has none', () => {
      const article = withBody([{ type: 'figure', src: '/blog/post-3/a.svg', alt: 'A sketch.', width: 640, height: 400 }]);
      expect(article.querySelector('figure.post-page__figure img')).not.toBeNull();
      expect(article.querySelector('figure.post-page__figure figcaption')).toBeNull();
    });

    it('BLOG-BODY-04: the blocks keep their order, and the rail lists only the section', () => {
      setUp(
        [
          post(3, {
            body: [
              { type: 'p', text: 'One.' },
              { type: 'quote', text: 'Two.' },
              { type: 'h2', id: 'three', text: 'Three' },
              { type: 'code', text: 'four' },
              { type: 'figure', src: '/blog/post-3/five.svg', alt: 'Five.', width: 10, height: 10 },
            ],
          }),
        ],
        'post-3',
      );
      const page = render('en').page;
      expect([...page.querySelector('article')!.children].map((el) => `${el.tagName.toLowerCase()}.${el.className}`)).toEqual([
        'p.',
        'figure.post-page__quote',
        'h2.',
        'pre.post-page__code',
        'figure.post-page__figure',
      ]);
      expect(texts(page.querySelector('nav.post-page__rail')!, 'a')).toEqual(['Three']);
    });
  });

  it('BLOG-POST-09: the end links LinkedIn, the older and the newer post, and all posts', () => {
    setUp([post(4), post(3), post(2)], 'post-3');
    const end = render('en').page.querySelector('section.post-page__end')!;
    expect(
      [...end.querySelectorAll('a')].map((a) => ({
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
        text: a.textContent?.replace(/\s+/g, ' ').trim(),
      })),
    ).toEqual([
      { href: 'https://www.linkedin.com/posts/post-3', target: '_blank', text: 'discuss en ↗ (new tab en)' },
      { href: '/en/blog/post-2', target: null, text: 'older en Title 2' },
      { href: '/en/blog/post-4', target: null, text: 'newer en Title 4' },
      { href: '/en/blog', target: null, text: 'back en → blog heading en' },
    ]);
  });

  it('BLOG-POST-10: the newest post has no newer card, and no LinkedIn link without a URL', () => {
    setUp([post(4, { linkedin: null }), post(3)], 'post-4');
    const end = render('en').page.querySelector('section.post-page__end')!;
    expect([...end.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/en/blog/post-3', '/en/blog']);
  });

  it('BLOG-POST-03: points search engines to the English page, and takes the link away on leaving', () => {
    setUp([post(3)], 'post-3');
    const { fixture } = render('pt');
    const document = TestBed.inject(DOCUMENT);
    const canonical = () => [...document.head.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute('href'));
    expect(canonical()).toEqual(['https://zuacaldeira.com/en/blog/post-3']);
    fixture.destroy();
    expect(canonical()).toEqual([]);
  });

  // Slice 5 (S14 in docs/examples/blog.md): the rail marks the section being read.
  describe('the rail\'s mark', () => {
    const rail = (page: HTMLElement) => [...page.querySelectorAll('nav.post-page__rail a')];
    const placeHeadings = (page: HTMLElement, tops: number[]) =>
      [...page.querySelectorAll('article h2')].forEach((h2, i) => {
        (h2 as HTMLElement).getBoundingClientRect = () => ({ top: tops[i] }) as DOMRect;
      });

    it('BLOG-RAIL-05: marks no link while every heading is below the line', async () => {
      const real = HTMLHeadingElement.prototype.getBoundingClientRect;
      HTMLHeadingElement.prototype.getBoundingClientRect = () => ({ top: 500 }) as DOMRect;
      try {
        setUp([post(3)], 'post-3');
        const { page, fixture } = render('en');
        await fixture.whenStable();
        fixture.detectChanges();
        expect(rail(page).map((a) => a.getAttribute('aria-current'))).toEqual([null, null]);
      } finally {
        HTMLHeadingElement.prototype.getBoundingClientRect = real;
      }
    });

    it('BLOG-RAIL-05: scrolling past the second heading marks its link "location", and only it', async () => {
      setUp([post(3)], 'post-3');
      const { page, fixture } = render('en');
      await fixture.whenStable();
      placeHeadings(page, [-500, 60]);
      window.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      fixture.detectChanges();
      expect(rail(page).map((a) => a.getAttribute('aria-current'))).toEqual([null, 'location']);
    });

    it('BLOG-RAIL-05: scrolling back above the first heading takes the mark away', async () => {
      setUp([post(3)], 'post-3');
      const { page, fixture } = render('en');
      await fixture.whenStable();
      placeHeadings(page, [-500, 60]);
      window.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      placeHeadings(page, [300, 900]);
      window.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      fixture.detectChanges();
      expect(rail(page).map((a) => a.getAttribute('aria-current'))).toEqual([null, null]);
    });
  });
});
