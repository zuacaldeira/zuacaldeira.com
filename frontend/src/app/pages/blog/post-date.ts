import { Language } from '../../models/i18n';

const LOCALES: Record<Language, string> = { en: 'en-GB', de: 'de-DE', pt: 'pt-PT' };

/**
 * A post's date, short, in the page language (BLOG-LIST-02; blog-spec.md): "8 Jan 2027",
 * "8. Jan. 2027", "8 jan. 2027". pt-PT gives "8/01/2027" for a short month in Node's ICU, so pt is
 * assembled from the day, the month alone and the year; the ISO date never reaches the page as text.
 */
export function postDate(iso: string, lang: Language, form: 'short' | 'long' = 'short'): string {
  const date = new Date(`${iso}T00:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(LOCALES[lang], { ...options, timeZone: 'UTC' }).format(date);
  // Long, on a post page (BLOG-POST-05): "11 December 2026", "11. Dezember 2026", "11 de dezembro de 2026".
  if (form === 'long') return format({ day: 'numeric', month: 'long', year: 'numeric' });
  return lang === 'pt'
    ? `${date.getUTCDate()} ${format({ month: 'short' })} ${date.getUTCFullYear()}`
    : format({ day: 'numeric', month: 'short', year: 'numeric' });
}
