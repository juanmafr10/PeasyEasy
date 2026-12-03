import assert from 'node:assert/strict';
import { test } from 'node:test';
import { t, tArticles, ui } from '../../src/i18n/ui.ts';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('both languages have the same keys and no empty strings', () => {
  assert.deepEqual(Object.keys(ui.en).sort(), Object.keys(ui.es).sort());
  for (const [lang, strings] of Object.entries(ui)) {
    for (const [key, value] of Object.entries(strings)) {
      assert.ok(value.trim(), `${lang}.${key} is empty`);
    }
  }
});

test('translations use the same placeholders', () => {
  // A placeholder missing in one language would print a raw "{n}" on the page.
  for (const key of Object.keys(ui.es) as (keyof typeof ui.es)[]) {
    assert.deepEqual(placeholders(ui.en[key]), placeholders(ui.es[key]), key);
  }
});

test('t fills placeholders and leaves unknown ones', () => {
  assert.equal(t('es', 'edition.title', { week: 49, year: 2026 }), 'Semana 49 de 2026');
  assert.equal(t('en', 'level.label', { n: 2 }), 'Level 2');
  // The archive filter fills {n} in the browser, so it must survive untouched.
  assert.equal(t('es', 'articles.other'), '{n} artículos');
});

test('tArticles uses the singular only for one', () => {
  assert.equal(tArticles('es', 1), '1 artículo');
  assert.equal(tArticles('es', 0), '0 artículos');
  assert.equal(tArticles('en', 3), '3 articles');
});
