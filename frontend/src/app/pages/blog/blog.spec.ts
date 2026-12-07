import { provideTestContent } from '../../content/content.testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Blog } from './blog';
import { I18nService } from '../../services/i18n.service';

describe('Blog', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTestContent()] });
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
});
