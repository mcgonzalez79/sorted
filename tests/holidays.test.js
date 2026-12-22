import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comingUp, holidayFor } from '../src/lib/holidays.js';
import { greeting } from '../src/lib/today.js';

test('Christmas is on for December 25 only, every year', () => {
  assert.equal(holidayFor('2026-12-24'), null);
  assert.equal(holidayFor('2026-12-25').key, 'christmas');
  assert.equal(holidayFor('2026-12-26'), null);
  assert.equal(holidayFor('2027-12-25').key, 'christmas');
  assert.equal(holidayFor('2026-11-25'), null);
});

test('a holiday has its own hello', () => {
  const xmas = holidayFor('2026-12-25');
  assert.equal(greeting('Maya', new Date(2026, 11, 25, 8), xmas), 'Merry Christmas, Maya.');
  assert.equal(greeting('', new Date(2026, 11, 25, 8), xmas), 'Merry Christmas.');
});

test("New Year's Eve and New Year's Day are one day each", () => {
  assert.equal(holidayFor('2026-12-30'), null);
  assert.equal(holidayFor('2026-12-31').key, 'newyear-eve');
  assert.equal(holidayFor('2027-01-01').key, 'newyear');
  assert.equal(holidayFor('2027-01-02'), null);
});

test("New Year's Eve says which year is ending", () => {
  const eve = holidayFor('2026-12-31');
  assert.equal(greeting('Maya', new Date(2026, 11, 31, 8), eve), 'Last day of 2026, Maya.');
});

test('previews go through the holidays, soonest first', () => {
  const keys = (iso) => comingUp(iso).map((h) => h.key);
  assert.deepEqual(keys('2026-12-22'), ['christmas', 'newyear-eve', 'newyear']);
  assert.deepEqual(keys('2026-12-25'), ['newyear-eve', 'newyear', 'christmas']);
  assert.deepEqual(keys('2027-01-01'), ['christmas', 'newyear-eve', 'newyear']);
});
