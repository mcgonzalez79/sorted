import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holidayFor } from '../src/lib/holidays.js';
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
