import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  editionRange,
  editionTitle,
  excerpt,
  formatAuthors,
  formatDate,
  plainText,
} from '../../src/lib/format.ts';

test('formatDate never shifts the day, whatever the local timezone', () => {
  const date = new Date('2026-12-03'); // UTC midnight, as content dates are parsed
  assert.equal(formatDate(date, 'es'), '3 de diciembre de 2026');
  assert.equal(formatDate(date, 'en'), 'December 3, 2026');
  assert.equal(formatDate(new Date('2027-01-01'), 'es'), '1 de enero de 2027');
});

test('formatAuthors joins up to three names in each language', () => {
  assert.equal(formatAuthors(['Ana'], 'es'), 'Ana');
  assert.equal(formatAuthors(['Ana', 'Luis'], 'es'), 'Ana y Luis');
  assert.equal(formatAuthors(['Ana', 'Luis'], 'en'), 'Ana and Luis');
  assert.equal(formatAuthors(['Ana', 'Luis', 'Eva'], 'es'), 'Ana, Luis y Eva');
});

test('formatAuthors shortens long author lists with et al.', () => {
  assert.equal(formatAuthors(['A', 'B', 'C', 'D'], 'es'), 'A, B, C et al.');
  assert.equal(formatAuthors(['A', 'B', 'C', 'D', 'E'], 'en'), 'A, B, C et al.');
});

test('editionTitle and editionRange', () => {
  assert.equal(editionTitle('2026-S49', 'es'), 'Semana 49 de 2026');
  assert.equal(editionTitle('2026-S49', 'en'), 'Week 49, 2026');
  assert.equal(editionTitle('2027-S03', 'es'), 'Semana 3 de 2027');
  assert.equal(editionRange('2026-S49', 'es'), 'Del 30 de noviembre de 2026 al 6 de diciembre de 2026');
  assert.equal(editionRange('2026-S49', 'en'), 'November 30, 2026 to December 6, 2026');
});

test('plainText strips markdown but keeps link text', () => {
  assert.equal(plainText('Un **modelo** con [datos](https://x.org) y _más_.'), 'Un modelo con datos y más.');
  assert.equal(plainText('línea uno\nlínea   dos'), 'línea uno línea dos');
});

test('excerpt keeps short text and cuts long text at a word boundary', () => {
  assert.equal(excerpt('texto corto', 160), 'texto corto');
  const cut = excerpt('uno dos tres cuatro', 10);
  assert.equal(cut, 'uno dos…');
  assert.ok(cut.length <= 10);
});

test('excerpt cuts a text with no spaces instead of emptying it', () => {
  const cut = excerpt('a'.repeat(200), 160);
  assert.equal(cut.length, 160);
  assert.ok(cut.endsWith('…'));
});
