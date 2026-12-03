import type { Lang } from './site';

/**
 * Subject areas. This is the only place to add, rename or recolor an area:
 * the content schema, filters, labels and colors all read from here.
 * Colors must keep at least 3:1 contrast against the page background
 * in their mode (light: --color-bg #fbfaf7, dark: #141619).
 */
export const AREAS = [
  {
    id: 'ia',
    name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
    color: { light: '#2563c9', dark: '#7aa7ff' },
  },
  {
    id: 'cuantica',
    name: { es: 'Computación cuántica', en: 'Quantum computing' },
    color: { light: '#7c4bc9', dark: '#b99bff' },
  },
  {
    id: 'teoria-juegos',
    name: { es: 'Teoría de juegos', en: 'Game theory' },
    color: { light: '#c2551f', dark: '#ff9b6b' },
  },
  {
    id: 'dinamica-opiniones',
    name: { es: 'Dinámica de opiniones', en: 'Opinion dynamics' },
    color: { light: '#b2367a', dark: '#f08cc2' },
  },
  {
    id: 'redes-complejas',
    name: { es: 'Redes complejas', en: 'Complex networks' },
    color: { light: '#18835f', dark: '#4fd0a5' },
  },
] as const satisfies readonly {
  id: string;
  name: Record<Lang, string>;
  color: { light: string; dark: string };
}[];

export type AreaId = (typeof AREAS)[number]['id'];

export const AREA_IDS = AREAS.map((a) => a.id) as [AreaId, ...AreaId[]];

export function areaName(id: AreaId, lang: Lang): string {
  return AREAS.find((a) => a.id === id)!.name[lang];
}

/** CSS that exposes each area color as `--area` on `[data-area="<id>"]`. */
export const AREA_CSS = AREAS.map(
  (a) => `[data-area="${a.id}"]{--area:light-dark(${a.color.light},${a.color.dark})}`,
).join('');
