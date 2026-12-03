import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isoWeekId, isoWeekRange } from '../../src/lib/dates.ts';

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

test('isoWeekId: regular weeks', () => {
  assert.equal(isoWeekId(day('2026-12-03')), '2026-S49');
  assert.equal(isoWeekId(day('2026-12-06')), '2026-S49'); // Sunday closes the week
  assert.equal(isoWeekId(day('2026-12-07')), '2026-S50'); // Monday opens the next one
});

test('isoWeekId: weeks crossing the year boundary', () => {
  assert.equal(isoWeekId(day('2021-01-01')), '2020-S53');
  assert.equal(isoWeekId(day('2024-12-30')), '2025-S01');
  assert.equal(isoWeekId(day('2026-01-01')), '2026-S01');
});

test('isoWeekRange: Monday to Sunday', () => {
  const { start, end } = isoWeekRange('2026-S49');
  assert.equal(iso(start), '2026-11-30');
  assert.equal(iso(end), '2026-12-06');

  const y2020 = isoWeekRange('2020-S53');
  assert.equal(iso(y2020.start), '2020-12-28');
  assert.equal(iso(y2020.end), '2021-01-03');
});

test('isoWeekId and isoWeekRange agree on every day of 2020-2030', () => {
  for (let d = day('2020-01-01'); d < day('2031-01-01'); d = new Date(d.getTime() + 86_400_000)) {
    const { start, end } = isoWeekRange(isoWeekId(d));
    assert.ok(start <= d && d <= end, `${iso(d)} outside its week ${isoWeekId(d)}`);
  }
});

test('isoWeekRange rejects malformed ids', () => {
  assert.throws(() => isoWeekRange('2026-49'));
});
