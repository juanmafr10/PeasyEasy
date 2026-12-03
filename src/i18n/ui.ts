import type { Lang } from '../config/site';

/** Interface strings. `{name}` placeholders are filled by `t()`. */
const es = {
  'site.tagline': 'Ciencia reciente explicada fácil',
  'site.description':
    'Cada semana, una selección de estudios científicos recientes explicados en pocas líneas.',

  'nav.label': 'Principal',
  'nav.skip': 'Saltar al contenido',
  'nav.home': 'Inicio',
  'nav.archive': 'Archivo',
  'nav.about': 'Sobre el proyecto',
  'lang.label': 'Idioma',
  'theme.dark': 'Modo oscuro',
  'footer.rss': 'RSS',

  'home.latest': 'Última edición',
  'home.previous': 'Ediciones anteriores',
  'home.empty': 'Todavía no hay artículos publicados.',
  'home.toArchive': 'Ver todos los artículos en el archivo',

  'edition.title': 'Semana {week} de {year}',
  'edition.range': 'Del {start} al {end}',

  'articles.one': '{n} artículo',
  'articles.other': '{n} artículos',

  'level.label': 'Nivel {n}',
  'level.1': 'Para todos',
  'level.2': 'Algo de base',
  'level.3': 'Exigente',

  'article.study': 'Ver el estudio',
  'article.more': 'Más información',
  'article.fallback': 'Este artículo aún no está traducido al español. Se muestra en inglés.',
  'article.edition': 'Publicado en la edición',
  'article.publishedIn': 'Publicado en',
  'article.identifier': 'Identificador',
  'article.peerReview': 'Revisado por pares',
  'article.peerReviewYes': 'Sí',
  'article.peerReviewNo': 'No, es un preprint',
  'article.code': 'Código y datos',
  'article.details': 'Datos rápidos',
  'article.curiosity': '¡Curiosidad!',
  'article.tags': 'Etiquetas',

  'badge.preprint': 'Preprint',
  'badge.preprintHint': 'sin revisión por pares',
  'badge.example': 'Ejemplo',

  'archive.title': 'Archivo',
  'archive.intro': 'Todos los artículos publicados, del más reciente al más antiguo.',
  'archive.filters': 'Filtrar artículos',
  'archive.area': 'Área',
  'archive.level': 'Nivel',
  'archive.allAreas': 'Todas',
  'archive.allLevels': 'Todos',
  'archive.none': 'Ningún artículo coincide con los filtros.',

  'notFound.title': 'Página no encontrada',
  'notFound.text': 'Esta página no existe o ha cambiado de dirección.',
  'notFound.home': 'Ir a la portada',
};

const en: Record<keyof typeof es, string> = {
  'site.tagline': 'Recent science, explained simply',
  'site.description':
    'Every week, a selection of recent scientific studies explained in a few lines.',

  'nav.label': 'Main',
  'nav.skip': 'Skip to content',
  'nav.home': 'Home',
  'nav.archive': 'Archive',
  'nav.about': 'About',
  'lang.label': 'Language',
  'theme.dark': 'Dark mode',
  'footer.rss': 'RSS',

  'home.latest': 'Latest edition',
  'home.previous': 'Previous editions',
  'home.empty': 'No articles published yet.',
  'home.toArchive': 'See every article in the archive',

  'edition.title': 'Week {week}, {year}',
  'edition.range': '{start} to {end}',

  'articles.one': '{n} article',
  'articles.other': '{n} articles',

  'level.label': 'Level {n}',
  'level.1': 'For everyone',
  'level.2': 'Some background helps',
  'level.3': 'Demanding',

  'article.study': 'Read the study',
  'article.more': 'More information',
  'article.fallback': 'This article is not available in English yet. It is shown in Spanish.',
  'article.edition': 'Published in the edition',
  'article.publishedIn': 'Published in',
  'article.identifier': 'Identifier',
  'article.peerReview': 'Peer reviewed',
  'article.peerReviewYes': 'Yes',
  'article.peerReviewNo': 'No, it is a preprint',
  'article.code': 'Code and data',
  'article.details': 'Quick facts',
  'article.curiosity': 'Fun fact!',
  'article.tags': 'Tags',

  'badge.preprint': 'Preprint',
  'badge.preprintHint': 'not peer reviewed',
  'badge.example': 'Example',

  'archive.title': 'Archive',
  'archive.intro': 'Every published article, newest first.',
  'archive.filters': 'Filter articles',
  'archive.area': 'Area',
  'archive.level': 'Level',
  'archive.allAreas': 'All',
  'archive.allLevels': 'All',
  'archive.none': 'No articles match these filters.',

  'notFound.title': 'Page not found',
  'notFound.text': 'This page does not exist or has moved.',
  'notFound.home': 'Go to the home page',
};

export type UIKey = keyof typeof es;

export const ui: Record<Lang, Record<UIKey, string>> = { es, en };

export function t(lang: Lang, key: UIKey, vars: Record<string, string | number> = {}): string {
  return ui[lang][key].replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function tArticles(lang: Lang, n: number): string {
  return t(lang, n === 1 ? 'articles.one' : 'articles.other', { n });
}
