import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ARTICLE_FOLDER,
  EDITION_ID,
  bodyWarnings,
  countWords,
  editionMismatch,
  isStudyId,
  pickLang,
} from '../../src/lib/rules.ts';

const words = (n: number) => Array.from({ length: n }, (_, i) => `palabra${i}`).join(' ');

test('isStudyId accepts DOIs and arXiv ids', () => {
  assert.ok(isStudyId('10.1073/pnas.1015648108'));
  assert.ok(isStudyId('10.1038/30918'));
  assert.ok(isStudyId('arXiv:2001.08361'));
  assert.ok(isStudyId('arXiv:2001.08361v2'));
  assert.ok(isStudyId('arXiv:1501.0001')); // old 4-digit numbering
});

test('isStudyId rejects common mistakes', () => {
  assert.ok(!isStudyId('https://doi.org/10.1038/30918'), 'DOI given as URL');
  assert.ok(!isStudyId('doi:10.1038/30918'));
  assert.ok(!isStudyId('2001.08361'), 'arXiv id without prefix');
  assert.ok(!isStudyId('arxiv:2001.08361'), 'wrong case');
  assert.ok(!isStudyId('arXiv: 2001.08361'));
  assert.ok(!isStudyId(''));
});

test('editionMismatch: null when the date is in the edition week', () => {
  assert.equal(editionMismatch(new Date('2026-12-03'), '2026-S49'), null);
  assert.equal(editionMismatch(new Date('2026-11-30'), '2026-S49'), null);
  assert.equal(editionMismatch(new Date('2026-12-06'), '2026-S49'), null);
});

test('editionMismatch: names the right week when wrong', () => {
  // The example in the original brief: 2026-12-07 is a Monday in week 50.
  const message = editionMismatch(new Date('2026-12-07'), '2026-S49');
  assert.match(message!, /2026-S50/);
  assert.match(editionMismatch(new Date('2021-01-01'), '2021-S01')!, /2020-S53/);
});

test('ARTICLE_FOLDER: valid names and the date they carry', () => {
  assert.equal(ARTICLE_FOLDER.exec('2026-12-03-redes-mundo-pequeno')?.[1], '2026-12-03');
  assert.ok(ARTICLE_FOLDER.test('2026-12-03-gpt4'));
});

test('ARTICLE_FOLDER rejects malformed names', () => {
  for (const name of [
    '2026-12-03',
    '2026-12-03-',
    '2026-12-3-slug',
    '2026-12-03-Slug',
    '2026-12-03-cooperación',
    '2026-12-03-dos--guiones',
    '2026-12-03-slug-',
    '2026-12-03_slug',
    'slug-2026-12-03',
  ]) {
    assert.ok(!ARTICLE_FOLDER.test(name), name);
  }
});

test('EDITION_ID format', () => {
  assert.ok(EDITION_ID.test('2026-S49'));
  assert.ok(EDITION_ID.test('2027-S03'));
  for (const id of ['2026-S3', '2026-49', '2026-W49', '26-S49', '2026-s49']) {
    assert.ok(!EDITION_ID.test(id), id);
  }
});

test('countWords ignores link URLs and extra whitespace', () => {
  assert.equal(countWords('  uno   dos\ntres  '), 3);
  assert.equal(countWords('ver [el estudio](https://doi.org/10.1038/30918) hoy'), 4);
  assert.equal(countWords(''), 0);
});

test('bodyWarnings: none inside 60-120 words', () => {
  assert.deepEqual(bodyWarnings(words(60)), []);
  assert.deepEqual(bodyWarnings(words(120)), []);
});

test('bodyWarnings: length outside 60-120', () => {
  assert.match(bodyWarnings(words(59))[0], /59 palabras/);
  assert.match(bodyWarnings(words(121))[0], /121 palabras/);
});

test('bodyWarnings: several paragraphs or headings', () => {
  assert.ok(bodyWarnings(`${words(40)}\n\n${words(40)}`).some((w) => /párrafo/.test(w)));
  assert.ok(bodyWarnings(`## Título\n${words(70)}`).some((w) => /encabezados/.test(w)));
  // A single line break inside the paragraph is fine.
  assert.deepEqual(bodyWarnings(`${words(40)}\n${words(40)}`), []);
});

test('pickLang: requested language first, then the others in order', () => {
  const langs = ['es', 'en'] as const;
  assert.deepEqual(pickLang({ es: 'hola', en: 'hi' }, 'en', langs), { value: 'hi', lang: 'en' });
  assert.deepEqual(pickLang({ es: 'hola' }, 'en', langs), { value: 'hola', lang: 'es' });
  assert.deepEqual(pickLang({ en: 'hi' }, 'es', langs), { value: 'hi', lang: 'en' });
  assert.equal(pickLang({}, 'es', langs), undefined);
});
