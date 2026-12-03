import type { Lang } from './site';

/** Animated page backgrounds; see Backdrop.astro. */
export const BACKDROPS = ['halftone', 'network', 'rays'] as const;
export type Backdrop = (typeof BACKDROPS)[number];

/**
 * Subject areas. This is the only place to add, rename or recolor an area:
 * the content schema, filters, labels and colors all read from here.
 * Colors must keep at least 3:1 contrast against the page background
 * in their mode, and 4.5:1 against --color-on-area, the text of the area tag.
 * `backdrop` is the animated page background shown while one of its articles is on screen.
 */
export const AREAS = [
  {
    id: 'ia',
    name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
    color: { light: '#2563c9', dark: '#7aa7ff' },
    backdrop: 'network',
  },
  {
    id: 'cuantica',
    name: { es: 'Computación cuántica', en: 'Quantum computing' },
    color: { light: '#7c4bc9', dark: '#b99bff' },
    backdrop: 'rays',
  },
  {
    id: 'teoria-juegos',
    name: { es: 'Teoría de juegos', en: 'Game theory' },
    color: { light: '#b04a17', dark: '#ff9b6b' },
    backdrop: 'halftone',
  },
  {
    id: 'dinamica-opiniones',
    name: { es: 'Dinámica de opiniones', en: 'Opinion dynamics' },
    color: { light: '#b2367a', dark: '#f08cc2' },
    backdrop: 'rays',
  },
  {
    id: 'redes-complejas',
    name: { es: 'Redes complejas', en: 'Complex networks' },
    color: { light: '#18835f', dark: '#4fd0a5' },
    backdrop: 'network',
  },
] as const satisfies readonly {
  id: string;
  name: Record<Lang, string>;
  color: { light: string; dark: string };
  backdrop: Backdrop;
}[];

export type AreaId = (typeof AREAS)[number]['id'];

export const AREA_IDS = AREAS.map((a) => a.id) as [AreaId, ...AreaId[]];

export function areaName(id: AreaId, lang: Lang): string {
  return AREAS.find((a) => a.id === id)!.name[lang];
}

export function areaBackdrop(id: AreaId): Backdrop {
  return AREAS.find((a) => a.id === id)!.backdrop;
}

/** CSS that exposes each area color as `--area` on `[data-area="<id>"]`. */
export const AREA_CSS = AREAS.map(
  (a) => `[data-area="${a.id}"]{--area:light-dark(${a.color.light},${a.color.dark})}`,
).join('');
