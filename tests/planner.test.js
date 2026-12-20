import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupItems, itemsOn, weekStrip, whenLabel, rangeTag, monthTag, dayTag, plannable } from '../src/lib/planner.js';

const today = '2026-12-19'; // a Saturday, as in the design
let n = 0;
const task = (due_date, extra = {}) => ({
  id: `t${++n}`, title: `Task ${n}`, due_date, category: null, is_habit: false, done_at: null,
  created_at: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, ...extra,
});

test('plannable leaves out undated, every-day and done tasks', () => {
  const items = [task(null), task('2026-12-19', { is_habit: true }), task('2026-12-19', { done_at: 'x' }), task('2026-12-19')];
  assert.equal(plannable(items).length, 1);
});

test('groupItems sorts tasks into the five groups', () => {
  const items = [
    task('2027-01-06'), task('2026-12-17'), task('2026-12-19'), task('2026-12-20'),
    task('2026-12-21'), task('2026-12-25'), task('2026-12-26'), task(null),
  ];
  const g = Object.fromEntries(groupItems(items, today).map((x) => [x.key, x.items.map((t) => t.due_date)]));
  assert.deepEqual(g.overdue, ['2026-12-17']);
  assert.deepEqual(g.today, ['2026-12-19']);
  assert.deepEqual(g.tomorrow, ['2026-12-20']);
  assert.deepEqual(g.week, ['2026-12-21', '2026-12-25']);
  assert.deepEqual(g.later, ['2026-12-26', '2027-01-06']);
  assert.equal(g.nodate.length, 1);
});

test('No date group holds open, undated, non-every-day tasks, last', () => {
  const items = [task(null), task(null, { is_habit: true }), task(null, { done_at: 'x' }), task('2026-12-19')];
  const groups = groupItems(items, today);
  const last = groups.at(-1);
  assert.equal(last.key, 'nodate');
  assert.equal(last.items.length, 1);
  assert.equal(whenLabel(null, today), 'NO DATE');
});

test('groupItems keeps an empty Today and drops other empty groups', () => {
  const keys = groupItems([task('2026-12-30')], today).map((x) => x.key);
  assert.deepEqual(keys, ['today', 'later']);
});

test('group labels', () => {
  const g = groupItems([], today)[0];
  assert.equal(g.sub, 'SAT 19');
  assert.equal(rangeTag('2026-12-21', '2026-12-25'), 'DEC 21–25');
  assert.equal(rangeTag('2026-12-29', '2027-01-02'), 'DEC 29–JAN 2');
  assert.equal(monthTag('2027-01-02'), 'JANUARY 2027');
  assert.equal(dayTag('2026-12-20'), 'SUN 20');
});

test('weekStrip starts two days back and colours dots by category', () => {
  const s = weekStrip(today, [task('2026-12-19', { category: 'school' }), task('2026-12-19'), task('2026-12-22')]);
  assert.deepEqual(s.map((d) => d.num), [17, 18, 19, 20, 21, 22, 23]);
  assert.deepEqual(s.map((d) => d.dow), ['THU', 'FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED']);
  assert.equal(s[2].dot, 'var(--blue)');
  assert.equal(s[2].count, 2);
  assert.equal(s[5].dot, 'var(--lavender)');
  assert.equal(s[3].dot, null);
});

test('whenLabel', () => {
  assert.equal(whenLabel('2026-12-19', today), 'ANYTIME');
  assert.equal(whenLabel('2026-12-20', today), 'ANYTIME');
  assert.equal(whenLabel('2026-12-17', today), 'WAS THU');
  assert.equal(whenLabel('2026-12-21', today), 'MON');
  assert.equal(whenLabel('2027-01-06', today), 'JAN 6 ’27');
  assert.equal(whenLabel('2026-12-28', today), 'DEC 28');
});

test('itemsOn', () => {
  assert.equal(itemsOn([task('2026-12-22'), task('2026-12-23')], '2026-12-22').length, 1);
});
