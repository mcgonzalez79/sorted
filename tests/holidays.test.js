import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comingUp, holidayFor } from '../src/lib/holidays.js';
import { isoDay } from '../src/lib/dates.js';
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
  const year = ['valentines', 'stpatricks', 'easter', 'july4', 'halloween', 'thanksgiving', 'christmas', 'newyear-eve', 'newyear'];
  assert.deepEqual(keys('2027-01-01'), year);
  assert.deepEqual(keys('2026-12-31'), ['newyear', ...year.slice(0, -1)]);
  assert.deepEqual(keys('2027-10-31'), [...year.slice(5), ...year.slice(0, 5)]);
});

test('Easter and Thanksgiving move with the year', () => {
  for (const day of ['2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21', '2038-04-25']) {
    assert.equal(holidayFor(day)?.key, 'easter', day);
  }
  assert.equal(holidayFor('2028-03-28'), null);
  for (const day of ['2027-11-25', '2028-11-23', '2029-11-22', '2030-11-28']) {
    assert.equal(holidayFor(day)?.key, 'thanksgiving', day);
  }
  assert.equal(holidayFor('2027-11-18'), null);
  assert.equal(holidayFor('2028-11-30'), null); // a fifth Thursday
});

test('every holiday is on for exactly one day a year', () => {
  for (const year of [2027, 2028]) {
    const seen = [];
    for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
      const h = holidayFor(isoDay(d));
      if (h) seen.push(h.key);
    }
    assert.deepEqual(seen, [
      'newyear', 'valentines', 'stpatricks', 'easter', 'july4', 'halloween', 'thanksgiving', 'christmas', 'newyear-eve',
    ]);
  }
});
