import { LOCALES, type Lang } from '../config/site.ts';
import { t } from '../i18n/ui.ts';
import { isoWeekRange, parseWeekId } from './dates.ts';

const MAX_AUTHORS = 3;

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALES[lang].bcp47, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** "A y B", "A, B y C", or "A, B, C et al." beyond three authors. */
export function formatAuthors(authors: readonly string[], lang: Lang): string {
  if (authors.length > MAX_AUTHORS) return `${authors.slice(0, MAX_AUTHORS).join(', ')} et al.`;
  return new Intl.ListFormat(LOCALES[lang].bcp47, { type: 'conjunction' }).format(authors);
}

export function editionTitle(id: string, lang: Lang): string {
  const { year, week } = parseWeekId(id)!;
  return t(lang, 'edition.title', { week, year });
}

export function editionRange(id: string, lang: Lang): string {
  const { start, end } = isoWeekRange(id);
  return t(lang, 'edition.range', { start: formatDate(start, lang), end: formatDate(end, lang) });
}

/** Markdown body as plain text, for meta descriptions and RSS. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerpt(text: string, max = 160): string {
  if (text.length <= max) return text;
  const lastSpace = text.lastIndexOf(' ', max - 1);
  // Without a space to cut at, cut mid-word rather than return an empty string.
  return `${text.slice(0, lastSpace > 0 ? lastSpace : max - 1)}…`;
}
