import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AREAS } from '../../src/config/areas.ts';
import { contrast } from './contrast.ts';

// Tokens are written as `--color-x: light-dark(#light, #dark);`
const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/gi)].map((m) => [
    m[1],
    { light: m[2], dark: m[3] },
  ]),
);
const MODES = ['light', 'dark'] as const;
const BACKGROUNDS = ['bg', 'surface', 'chip', 'notice'];

test('every color token has a light and a dark value', () => {
  const declared = [...css.matchAll(/--color-([\w-]+):/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(tokens).sort(), declared.sort());
});

test('text colors reach 4.5:1 on every background, in both modes', () => {
  for (const fg of ['text', 'text-muted', 'link']) {
    for (const bg of BACKGROUNDS) {
      for (const mode of MODES) {
        const ratio = contrast(tokens[fg][mode], tokens[bg][mode]);
        assert.ok(ratio >= 4.5, `${fg} on ${bg} (${mode}): ${ratio.toFixed(2)}`);
      }
    }
  }
});

test('focus ring reaches 3:1 on the backgrounds, in both modes', () => {
  for (const bg of BACKGROUNDS) {
    for (const mode of MODES) {
      const ratio = contrast(tokens.focus[mode], tokens[bg][mode]);
      assert.ok(ratio >= 3, `focus on ${bg} (${mode}): ${ratio.toFixed(2)}`);
    }
  }
});

test('area colors reach 3:1 on the page and card backgrounds, in both modes', () => {
  for (const area of AREAS) {
    for (const bg of ['bg', 'surface']) {
      for (const mode of MODES) {
        const ratio = contrast(area.color[mode], tokens[bg][mode]);
        assert.ok(ratio >= 3, `${area.id} on ${bg} (${mode}): ${ratio.toFixed(2)}`);
      }
    }
  }
});

test('areas have unique, URL-safe ids and names in both languages', () => {
  const ids = AREAS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate area id');
  for (const area of AREAS) {
    assert.match(area.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(area.name.es.trim() && area.name.en.trim(), `${area.id} without a name`);
  }
});

test('the area table in CONTENIDO.md matches src/config/areas.ts', () => {
  const doc = readFileSync(new URL('../../CONTENIDO.md', import.meta.url), 'utf8');
  const section = doc.slice(doc.indexOf('#### Áreas'), doc.indexOf('### 2.3'));
  // slice(1) skips the header row, whose first cell is `area`.
  const documented = [...section.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map((m) => m[1]).slice(1);
  assert.deepEqual(documented, AREAS.map((a) => a.id));
});
