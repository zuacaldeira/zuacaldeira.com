import { provideTestContent } from '../../../content/content.testing';
import { TestBed } from '@angular/core/testing';
import { TextRows } from './text-rows';
import { I18nService } from '../../../services/i18n.service';

describe('TextRows', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTestContent()] });
  });

  const render = (lang: 'en' | 'de' | 'pt'): HTMLElement => {
    TestBed.inject(I18nService).setLanguage(lang);
    const fixture = TestBed.createComponent(TextRows);
    fixture.detectChanges();
    return fixture.nativeElement;
  };

  const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim();

  it('WR-LIST-01, 02: should list the texts in order under a hidden heading, each with year, kind, title, authors and venue', () => {
    const el = render('de');
    const h2 = el.querySelector('h2');
    expect(text(h2)).toBe('publications heading de');
    expect(h2?.classList).toContain('visually-hidden');
    const items = [...el.querySelectorAll('ul > li')].map((li) => ({
      year: text(li.querySelector('.wr-texts__year')),
      kind: text(li.querySelector('.wr-texts__kind')),
      title: text(li.querySelector('h3')),
      authors: text(li.querySelector('.wr-texts__authors')),
      venue: text(li.querySelector('.wr-texts__venue')),
    }));
    expect(items).toEqual([
      { year: '2026', kind: 'workshop de', title: 'A Paper', authors: 'A. Self', venue: 'W 2026 · A Workshop' },
      {
        year: '2010',
        kind: 'conference de',
        title: 'An Article',
        authors: 'B. Other, A. Z. Self',
        venue: 'C 2010 · A Conference',
      },
    ]);
  });

  it('WR-LIST-03: should set the author\'s own name in bold, and only it', () => {
    const bold = [...render('en').querySelectorAll('ul > li')].map((li) =>
      [...li.querySelectorAll('.wr-texts__authors b')].map((b) => text(b)),
    );
    expect(bold).toEqual([['A. Self'], ['A. Z. Self']]);
  });

  it('WR-LIST-04: should show a note only on the text that has one, in the page language', () => {
    const notes = [...render('pt').querySelectorAll('ul > li')].map((li) =>
      [...li.querySelectorAll('.wr-texts__note')].map((note) => text(note)),
    );
    expect(notes).toEqual([['note pt'], []]);
  });

  const attrs = (a: Element, ...names: string[]) =>
    Object.fromEntries(names.map((name) => [name, a.getAttribute(name)]));

  it('WR-LIST-05: should link a text on the site with the read label, in this tab, as an English PDF', () => {
    const links = [...render('de').querySelectorAll('ul > li')[0].querySelectorAll('a')];
    expect(links.map((a) => ({ text: text(a), ...attrs(a, 'href', 'target', 'rel', 'type', 'hreflang') }))).toEqual([
      {
        text: 'read de',
        href: '/assets/pdfs/paper.pdf',
        target: null,
        rel: null,
        type: 'application/pdf',
        hreflang: 'en',
      },
    ]);
  });

  it('WR-LIST-06: should link a text elsewhere with its own label, in a new tab, and say so in words', () => {
    const links = [...render('de').querySelectorAll('ul > li')[1].querySelectorAll('a')];
    expect(
      links.map((a) => ({
        name: [...a.childNodes]
          .filter((node) => !(node instanceof Element && node.getAttribute('aria-hidden') === 'true'))
          .map((node) => node.textContent)
          .join('')
          .replace(/\s+/g, ' ')
          .trim(),
        hidden: text(a.querySelector('.visually-hidden')),
        arrow: text(a.querySelector('[aria-hidden="true"]')),
        ...attrs(a, 'href', 'target', 'rel', 'hreflang'),
      })),
    ).toEqual([
      {
        name: 'example.org (new tab de)',
        hidden: '(new tab de)',
        arrow: '↗',
        href: 'https://example.org/article',
        target: '_blank',
        rel: 'noopener noreferrer',
        hreflang: 'en',
      },
    ]);
  });

  // Each text's title language, what is never translated, and its "in English" line.
  const english = (el: HTMLElement) =>
    [...el.querySelectorAll('ul > li')].map((li) => ({
      titleLang: li.querySelector('h3')?.getAttribute('lang'),
      notTranslated: [...li.querySelectorAll('[translate="no"]')].map((node) => node.className),
      line: [...li.querySelectorAll('.wr-texts__lang')].map((line) => text(line)),
    }));

  it('WR-LIST-07, 09 (D10): should mark the titles English and untranslated on a German page, and say each is in English', () => {
    const shown = {
      titleLang: 'en',
      notTranslated: ['wr-texts__title', 'wr-texts__authors', 'wr-texts__venue'],
      line: ['in English de'],
    };
    expect(english(render('de'))).toEqual([shown, shown]);
  });

  it('WR-LIST-09 (D10): should not say a text is in English on an English page', () => {
    const shown = {
      titleLang: null,
      notTranslated: ['wr-texts__title', 'wr-texts__authors', 'wr-texts__venue'],
      line: [],
    };
    expect(english(render('en'))).toEqual([shown, shown]);
  });
});
