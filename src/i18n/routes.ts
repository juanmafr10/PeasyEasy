import type { Lang } from '../config/site';

/**
 * Translated URL segments. Every page exists in every language, so switching
 * language only swaps the segment and keeps the same page.
 */
const SEGMENTS = {
  home: { es: '', en: '' },
  archive: { es: 'archivo', en: 'archive' },
  about: { es: 'sobre', en: 'about' },
  edition: { es: 'edicion', en: 'edition' },
  article: { es: 'articulo', en: 'article' },
} as const satisfies Record<string, Record<Lang, string>>;

export type RouteName = keyof typeof SEGMENTS;

export interface Route {
  name: RouteName;
  /** Edition id or article folder name. */
  param?: string;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Path inside a language, without base or language prefix (e.g. `articulo/2026-12-03-x`). */
export function routePath(lang: Lang, route: Route): string {
  return [SEGMENTS[route.name][lang], route.param].filter(Boolean).join('/');
}

/** Site-relative URL of a page, base included (e.g. `/PeasyEasy/es/archivo/`). */
export function localePath(lang: Lang, route: Route): string {
  const path = routePath(lang, route);
  return `${BASE}/${lang}/${path ? `${path}/` : ''}`;
}

/** Site-relative URL of a file at the site root, base included. */
export function withBase(file: string): string {
  return `${BASE}/${file}`;
}
