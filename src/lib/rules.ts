// Pure content rules shared by the schema, the content loader and the unit tests.
// Messages are in Spanish, like the field names.
import type { Lang } from '../config/site';
import { isoWeekId } from './dates.ts';

export const ARTICLE_FOLDER = /^(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const EDITION_ID = /^\d{4}-S\d{2}$/;
export const WORDS = { min: 60, max: 120 } as const;
/** Summary, method and finding: each one becomes its own panel. */
export const PARAGRAPHS = 3;

const DOI = /^10\.\d{4,9}\/\S+$/;
const ARXIV = /^arXiv:\d{4}\.\d{4,5}(v\d+)?$/;

/** True for a bare DOI (`10.xxxx/...`) or an arXiv id (`arXiv:XXXX.XXXXX`). */
export function isStudyId(id: string): boolean {
  return DOI.test(id) || ARXIV.test(id);
}

/** Error message when `edicion` is not the ISO week of `fecha`, else null. */
export function editionMismatch(fecha: Date, edicion: string): string | null {
  const week = isoWeekId(fecha);
  return week === edicion ? null : `fecha_publicacion cae en la semana ${week}, no en ${edicion}`;
}

/** Words in a markdown body; link URLs do not count. */
export function countWords(markdown: string): number {
  return markdown.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(Boolean).length;
}

/** Paragraphs of a markdown body: blocks separated by blank lines. */
export function countParagraphs(markdown: string): number {
  return markdown.split(/\n\s*\n/).filter((block) => block.trim()).length;
}

/** Error message when the body does not have exactly `PARAGRAPHS` paragraphs, else null. */
export function paragraphError(body: string): string | null {
  const n = countParagraphs(body);
  return n === PARAGRAPHS
    ? null
    : `el texto debe tener ${PARAGRAPHS} párrafos separados por una línea en blanco (tiene ${n})`;
}

/** Style problems in an article body; empty when it follows the rules. */
export function bodyWarnings(body: string): string[] {
  const text = body.trim();
  const warnings: string[] = [];
  const words = countWords(text);
  if (words < WORDS.min || words > WORDS.max) {
    warnings.push(`${words} palabras (recomendado: ${WORDS.min}-${WORDS.max})`);
  }
  if (/^#/m.test(text)) warnings.push('el texto no debe llevar encabezados');
  return warnings;
}

/** Only the conclusion, a headline-like sentence in the third paragraph, is marked with `**bold**`. */
export function highlightWarning(body: string): string | null {
  const marks = body.match(/\*\*[^*]+\*\*/g) ?? [];
  const third = body.trim().split(/\n\s*\n/)[2] ?? '';
  if (marks.length === 1 && third.includes(marks[0])) return null;
  return `marca con **negrita** solo la conclusión, una frase en el tercer párrafo (hay ${marks.length})`;
}

/** The value for `lang`, or else for the first language in `langs` that has one. */
export function pickLang<T>(
  byLang: Partial<Record<Lang, T>>,
  lang: Lang,
  langs: readonly Lang[],
): { value: T; lang: Lang } | undefined {
  const found = [lang, ...langs.filter((l) => l !== lang)].find((l) => byLang[l] !== undefined);
  return found && { value: byLang[found]!, lang: found };
}
