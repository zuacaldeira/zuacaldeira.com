import { provideTestContent } from '../../content/content.testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Publications } from './publications';
import { I18nService } from '../../services/i18n.service';

describe('Publications', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTestContent()] });
  });

  it('WR-PAGE-03 (D11): should title the page with the full name and its heading', () => {
    TestBed.inject(I18nService).setLanguage('de');
    TestBed.createComponent(Publications).detectChanges();
    expect(TestBed.inject(Title).getTitle()).toBe('Alexandre Zua Caldeira — publications heading de');
  });

  it('WR-HEAD-02: should open with the eyebrow, the one <h1> and the intro in the page language', () => {
    TestBed.inject(I18nService).setLanguage('de');
    const fixture = TestBed.createComponent(Publications);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const texts = (selector: string) =>
      [...page.querySelectorAll(selector)].map((el) => el.textContent?.trim());
    expect(texts('.page-head__eyebrow')).toEqual(['publications eyebrow de']);
    expect(texts('h1')).toEqual(['publications heading de']);
    expect(texts('.page-head__intro')).toEqual(['publications intro de']);
  });

  it('WR-LIST-01: should show the list of texts after the head', () => {
    TestBed.inject(I18nService).setLanguage('en');
    const fixture = TestBed.createComponent(Publications);
    fixture.detectChanges();
    const parts = [...(fixture.nativeElement as HTMLElement).children].map((el) => el.tagName);
    expect(parts).toEqual(['APP-PAGE-HEAD', 'APP-TEXT-ROWS']);
  });
});
