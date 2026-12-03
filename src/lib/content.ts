import { getCollection, type CollectionEntry } from 'astro:content';
import { hasAnimation } from '../animations';
import { LANGS, type Lang } from '../config/site';
import { ARTICLE_FOLDER, EDITION_ID, bodyWarnings, highlightWarning, paragraphError, pickLang } from './rules';

export type ArticleMeta = CollectionEntry<'articleMeta'>['data'];
export type ArticleText = CollectionEntry<'articleTexts'>;
export type EditionIntro = CollectionEntry<'editions'>;

export interface Article {
  /** Folder name, e.g. `2026-12-03-slug`. */
  id: string;
  meta: ArticleMeta;
  /** Text shown for the requested language (the other one if it is missing). */
  text: ArticleText;
  /** Language of `text`; differs from the page language on fallback. */
  textLang: Lang;
  /** Languages with their own text file. */
  langs: Lang[];
}

export interface Edition {
  id: string;
  articles: Article[];
  intro?: { entry: EditionIntro; lang: Lang };
}

// Warnings are printed once per build, not once per page.
let warned = false;

/** Splits an entry id like `folder/es` into folder and language. */
function splitId(id: string): [string, Lang] {
  const slash = id.lastIndexOf('/');
  return [id.slice(0, slash), id.slice(slash + 1) as Lang];
}

/**
 * All articles in `lang`, newest first. Throws (and so fails the build) on
 * structural errors; prints warnings for style problems.
 */
export async function getArticles(lang: Lang): Promise<Article[]> {
  const [metas, texts] = await Promise.all([
    getCollection('articleMeta'),
    getCollection('articleTexts'),
  ]);

  const textsByFolder = new Map<string, Partial<Record<Lang, ArticleText>>>();
  for (const text of texts) {
    const [folder, textLang] = splitId(text.id);
    textsByFolder.set(folder, { ...textsByFolder.get(folder), [textLang]: text });
  }

  const errors: string[] = [];
  const warnings: string[] = [];
  const articles: Article[] = [];

  for (const { id, data } of metas) {
    const folder = ARTICLE_FOLDER.exec(id);
    if (!folder) {
      errors.push(`articulos/${id}: la carpeta debe llamarse AAAA-MM-DD-slug (minúsculas, números y guiones)`);
      continue;
    }
    const published = data.fecha_publicacion.toISOString().slice(0, 10);
    if (folder[1] !== published) {
      errors.push(`articulos/${id}: la fecha de la carpeta no coincide con fecha_publicacion (${published})`);
    }

    if (!hasAnimation(id)) errors.push(`articulos/${id}: falta su animación en src/animations/${id}.astro`);

    const byLang = textsByFolder.get(id) ?? {};
    const shown = pickLang(byLang, lang, LANGS);
    if (!shown) {
      errors.push(`articulos/${id}: falta es.md o en.md (al menos uno es obligatorio)`);
      continue;
    }
    for (const text of Object.values(byLang)) {
      const where = text.filePath ?? text.id;
      if (!text.body?.trim()) {
        errors.push(`${where}: el texto está vacío`);
        continue;
      }
      const paragraphs = paragraphError(text.body);
      if (paragraphs) errors.push(`${where}: ${paragraphs}`);
      warnings.push(...bodyWarnings(text.body).map((w) => `${where}: ${w}`));
      const highlight = highlightWarning(text.body);
      if (highlight) warnings.push(`${where}: ${highlight}`);
    }
    articles.push({
      id,
      meta: data,
      text: shown.value,
      textLang: shown.lang,
      langs: LANGS.filter((l) => byLang[l]),
    });
  }

  const metaIds = new Set(metas.map((m) => m.id));
  for (const folder of textsByFolder.keys()) {
    if (!metaIds.has(folder)) errors.push(`articulos/${folder}: falta meta.yaml`);
  }

  if (errors.length) throw new Error(`Contenido no válido:\n- ${errors.join('\n- ')}`);
  if (!warned) {
    warned = true;
    for (const warning of warnings) console.warn(`[contenido] Aviso: ${warning}`);
  }

  return articles.sort(
    (a, b) =>
      b.meta.fecha_publicacion.getTime() - a.meta.fecha_publicacion.getTime() ||
      a.id.localeCompare(b.id),
  );
}

/** Editions that have at least one article, newest first. */
export async function getEditions(lang: Lang, articles: Article[]): Promise<Edition[]> {
  const intros = await getCollection('editions');
  const introsById = new Map<string, Partial<Record<Lang, EditionIntro>>>();
  for (const intro of intros) {
    const [id, introLang] = splitId(intro.id);
    if (!EDITION_ID.test(id)) {
      throw new Error(`Contenido no válido: ediciones/${id} debe llamarse AAAA-SNN, por ejemplo 2026-S49`);
    }
    introsById.set(id, { ...introsById.get(id), [introLang]: intro });
  }

  const byId = new Map<string, Article[]>();
  for (const article of articles) {
    const id = article.meta.edicion;
    byId.set(id, [...(byId.get(id) ?? []), article]);
  }

  return [...byId.keys()]
    .sort((a, b) => b.localeCompare(a))
    .map((id) => {
      const intro = pickLang(introsById.get(id) ?? {}, lang, LANGS);
      return {
        id,
        articles: byId.get(id)!,
        intro: intro && { entry: intro.value, lang: intro.lang },
      };
    });
}
