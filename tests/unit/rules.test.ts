import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ARTICLE_FOLDER,
  EDITION_ID,
  bodyWarnings,
  paragraphError,
  countWords,
  editionMismatch,
  highlightWarning,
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

test('bodyWarnings: headings', () => {
  assert.ok(bodyWarnings(`## Título\n${words(70)}`).some((w) => /encabezados/.test(w)));
  assert.deepEqual(bodyWarnings(`${words(20)}\n\n${words(20)}\n\n${words(20)}`), []);
});

test('paragraphError: exactly three paragraphs separated by blank lines', () => {
  assert.equal(paragraphError(`${words(20)}\n\n${words(20)}\n\n${words(20)}`), null);
  // Blank lines holding spaces, or several in a row, still make one separation.
  assert.equal(paragraphError(`\n${words(20)}\n  \n${words(20)}\n\n\n${words(20)}\n`), null);
  assert.match(paragraphError(words(60))!, /tiene 1/);
  // A single line break stays inside the paragraph.
  assert.match(paragraphError(`${words(20)}\n${words(20)}\n\n${words(20)}`)!, /tiene 2/);
  assert.match(paragraphError(`${words(15)}\n\n`.repeat(4))!, /tiene 4/);
});

test('highlightWarning: one bold sentence, in the third paragraph', () => {
  const body = (third: string, first = words(10)) => `${first}\n\n${words(10)}\n\n${third}`;
  assert.equal(highlightWarning(body(`**La conclusión.** ${words(10)}`)), null);
  assert.match(highlightWarning(body(words(10)))!, /hay 0/);
  assert.match(highlightWarning(body(`**Una.** ${words(5)} **otra**`))!, /hay 2/);
  assert.match(highlightWarning(body(words(10), `**Fuera de sitio.** ${words(5)}`))!, /hay 1/);
});

test('pickLang: requested language first, then the others in order', () => {
  const langs = ['es', 'en'] as const;
  assert.deepEqual(pickLang({ es: 'hola', en: 'hi' }, 'en', langs), { value: 'hi', lang: 'en' });
  assert.deepEqual(pickLang({ es: 'hola' }, 'en', langs), { value: 'hola', lang: 'es' });
  assert.deepEqual(pickLang({ en: 'hi' }, 'es', langs), { value: 'hi', lang: 'en' });
  assert.equal(pickLang({}, 'es', langs), undefined);
});
