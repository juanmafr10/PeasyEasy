// Checks the built site in dist/. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AREAS } from '../../src/config/areas.ts';

const root = new URL('../../', import.meta.url);
const dist = new URL('dist/', root);
if (!existsSync(new URL('index.html', dist))) throw new Error('dist/ not found: run `npm run build` first');
const read = (path: string) => readFileSync(new URL(path, dist), 'utf8');

const config = readFileSync(new URL('astro.config.ts', root), 'utf8');
const SITE = /const SITE = '([^']+)'/.exec(config)![1];
const BASE = /const BASE = '([^']*)'/.exec(config)![1].replace(/\/$/, '');

// Expected URLs, written out on purpose: they are what readers share and search engines index.
const SEGMENTS = {
  es: { archive: 'archivo', about: 'sobre', edition: 'edicion', article: 'articulo' },
  en: { archive: 'archive', about: 'about', edition: 'edition', article: 'article' },
} as const;
const LANGS = Object.keys(SEGMENTS) as (keyof typeof SEGMENTS)[];

const contentDir = new URL('src/content/articulos/', root);
const articles = readdirSync(contentDir).map((id) => {
  const files = readdirSync(new URL(`${id}/`, contentDir));
  const meta = readFileSync(new URL(`${id}/meta.yaml`, contentDir), 'utf8');
  return {
    id,
    langs: LANGS.filter((l) => files.includes(`${l}.md`)),
    preprint: /revisado_por_pares:\s*false/.test(meta),
  };
});

const htmlFiles = (readdirSync(dist, { recursive: true }) as string[])
  .map((f) => f.replace(/\\/g, '/'))
  .filter((f) => f.endsWith('.html'));
const localizedPages = htmlFiles.filter((f) => LANGS.some((l) => f.startsWith(`${l}/`)));

/** dist file for a site-relative or absolute URL of this site, or null if it is external. */
function fileFor(url: string): string | null {
  const path = url.startsWith(SITE) ? url.slice(SITE.length) : url;
  if (!path.startsWith(`${BASE}/`)) return null;
  const local = decodeURI(path.slice(BASE.length + 1).replace(/[?#].*$/, ''));
  return local === '' || local.endsWith('/') ? `${local}index.html` : local;
}

const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];
const switchLink = (html: string, lang: string) =>
  tags(html, 'a').find((a) => attr(a, 'data-lang') === lang);

test('every internal link and asset points to a file that exists', () => {
  const broken: string[] = [];
  for (const file of htmlFiles) {
    const html = read(file);
    for (const [, url] of html.matchAll(/\s(?:href|src|content)="([^"]+)"/g)) {
      const target = fileFor(url);
      if (target !== null && !existsSync(new URL(target, dist))) broken.push(`${file} -> ${url}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('the same pages exist in every language', () => {
  const count = (lang: string) => localizedPages.filter((f) => f.startsWith(`${lang}/`)).length;
  for (const lang of LANGS) assert.equal(count(lang), count(LANGS[0]), lang);
});

test('expected URLs exist in both languages', () => {
  for (const lang of LANGS) {
    const s = SEGMENTS[lang];
    for (const path of ['', `${s.archive}/`, `${s.about}/`]) {
      assert.ok(existsSync(new URL(`${lang}/${path}index.html`, dist)), `${lang}/${path}`);
    }
    for (const article of articles) {
      const path = `${lang}/${s.article}/${article.id}/index.html`;
      assert.ok(existsSync(new URL(path, dist)), path);
    }
  }
});

test('the language switch goes to the same page in the other language and back', () => {
  for (const file of localizedPages) {
    const lang = file.slice(0, 2);
    for (const other of LANGS.filter((l) => l !== lang)) {
      const link = switchLink(read(file), other);
      assert.ok(link, `${file}: no link to ${other}`);
      const target = fileFor(attr(link, 'href')!)!;
      assert.ok(target.startsWith(`${other}/`), `${file} -> ${target}`);
      const back = switchLink(read(target), lang);
      assert.equal(fileFor(attr(back!, 'href')!), file, `${target} does not link back to ${file}`);
    }
  }
});

test('pages declare their language and have exactly one h1', () => {
  for (const file of localizedPages) {
    const html = read(file);
    assert.equal(attr(tags(html, 'html')[0] ?? '', 'lang'), file.slice(0, 2), file);
    assert.equal(tags(html, 'h1').length, 1, `${file}: h1 count`);
  }
});

test('no template leftovers such as undefined, NaN or raw placeholders', () => {
  for (const file of htmlFiles) {
    const text = read(file)
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      // The archive counter keeps "{n}" in a data attribute on purpose.
      .replace(/\sdata-other="[^"]*"/g, '');
    for (const leftover of ['undefined', 'NaN', '[object Object]', '{n}', '{week}', '{year}']) {
      assert.ok(!text.includes(leftover), `${file} contains ${leftover}`);
    }
  }
});

test('article pages: canonical, hreflang and Open Graph metadata', () => {
  for (const article of articles) {
    for (const lang of LANGS) {
      const file = `${lang}/${SEGMENTS[lang].article}/${article.id}/index.html`;
      const html = read(file);
      const links = tags(html, 'link');
      const canonical = attr(links.find((l) => attr(l, 'rel') === 'canonical')!, 'href')!;
      // A fallback page (no text in its language) points to the original.
      const canonicalLang = article.langs.includes(lang) ? lang : article.langs[0];
      assert.equal(fileFor(canonical), `${canonicalLang}/${SEGMENTS[canonicalLang].article}/${article.id}/index.html`);
      assert.ok(canonical.startsWith(SITE), `${file}: canonical must be absolute`);

      const hreflangs = links.map((l) => attr(l, 'hreflang')).filter(Boolean).sort();
      assert.deepEqual(hreflangs, [...article.langs, 'x-default'].sort(), file);

      for (const property of ['og:title', 'og:description', 'og:url', 'og:locale']) {
        const meta = tags(html, 'meta').find((m) => attr(m, 'property') === property);
        assert.ok(meta && attr(meta, 'content'), `${file}: ${property}`);
      }
    }
  }
});

test('the Preprint badge appears exactly on non peer-reviewed studies', () => {
  for (const article of articles) {
    const html = read(`es/${SEGMENTS.es.article}/${article.id}/index.html`);
    assert.equal(/>\s*Preprint\b/.test(html), article.preprint, article.id);
  }
});

test('archive lists every article once, with filterable area and level', () => {
  const areaIds = AREAS.map((a) => a.id) as string[];
  for (const lang of LANGS) {
    const items = tags(read(`${lang}/${SEGMENTS[lang].archive}/index.html`), 'li').filter((li) =>
      /\sdata-filter-item\b/.test(li),
    );
    assert.equal(items.length, articles.length, lang);
    for (const item of items) {
      assert.ok(areaIds.includes(attr(item, 'data-area')!), item);
      assert.match(attr(item, 'data-nivel')!, /^[123]$/, item);
    }
  }
});

test('RSS feeds carry only articles written in their language, with working links', () => {
  for (const lang of LANGS) {
    const xml = read(`${lang}/rss.xml`);
    assert.match(xml, /^<\?xml[\s\S]*<rss[\s\S]*<\/rss>\s*$/);
    assert.match(xml, new RegExp(`<language>${lang}</language>`));
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]);
    assert.equal(links.length, articles.filter((a) => a.langs.includes(lang)).length, lang);
    for (const link of links) assert.ok(existsSync(new URL(fileFor(link)!, dist)), link);
  }
});

test('sitemap lists localized pages only, all of them existing', () => {
  assert.ok(existsSync(new URL('sitemap-index.xml', dist)));
  const sitemaps = readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  const locs = sitemaps.flatMap((f) => [...read(f).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  assert.equal(locs.length, localizedPages.length);
  for (const loc of locs) {
    const file = fileFor(loc);
    assert.ok(file && LANGS.some((l) => file.startsWith(`${l}/`)), loc);
    assert.ok(existsSync(new URL(file, dist)), loc);
  }
});

test('root page redirects to a language, with a fallback without JavaScript', () => {
  const html = read('index.html');
  assert.match(html, /location\.replace/);
  assert.match(html, new RegExp(`<noscript>\\s*<meta http-equiv="refresh" content="0; url=${BASE}/es/"`));
  assert.match(html, /<meta name="robots" content="noindex"/);
});

test('404 page exists for GitHub Pages', () => {
  assert.ok(existsSync(new URL('404.html', dist)));
});
