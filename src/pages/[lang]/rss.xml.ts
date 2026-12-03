import rss from '@astrojs/rss';
import type { APIRoute, GetStaticPaths } from 'astro';
import { areaName } from '../../config/areas';
import { LANGS, SITE_NAME, type Lang } from '../../config/site';
import { localePath } from '../../i18n/routes';
import { t } from '../../i18n/ui';
import { getArticles } from '../../lib/content';
import { plainText } from '../../lib/format';

export const getStaticPaths = (() => LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) => {
  const lang = params.lang as Lang;
  // Each feed only carries articles actually written in its language.
  const articles = (await getArticles(lang)).filter((a) => a.textLang === lang);

  return rss({
    title: SITE_NAME,
    description: t(lang, 'site.description'),
    site: new URL(localePath(lang, { name: 'home' }), site),
    customData: `<language>${lang}</language>`,
    items: articles.map((a) => ({
      title: a.text.data.titulo,
      link: new URL(localePath(lang, { name: 'article', param: a.id }), site).href,
      pubDate: a.meta.fecha_publicacion,
      description: plainText(a.text.body ?? ''),
      categories: [areaName(a.meta.area, lang), ...a.text.data.etiquetas],
    })),
  });
};
