import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RING, cleanDays, habitList, habitProgress, habitsOn, habitStreak, msUntilMidnight, nextDue, repeatLabel, repeatMode, savedNote, weekGrid,
} from '../src/lib/habits.js';

const h = (id, created, extra = {}) => ({ id, title: id, is_habit: true, created_at: created, ...extra });

test('habitList keeps only every-day tasks, oldest first', () => {
  const items = [
    h('c', '2026-12-03T00:00:00Z'),
    { id: 'x', is_habit: false, created_at: '2026-12-01T00:00:00Z' },
    h('a', '2026-12-01T00:00:00Z'),
    h('b', '2026-12-02T00:00:00Z'),
  ];
  assert.deepEqual(habitList(items).map((t) => t.id), ['a', 'b', 'c']);
});

test('habitProgress counts only ticks of listed habits', () => {
  const habits = [h('a', '1'), h('b', '2'), h('c', '3')];
  const p = habitProgress(habits, ['a', 'gone']);
  assert.equal(p.done, 1);
  assert.equal(p.left, 2);
  assert.equal(p.title, 'Growing strong.');
  assert.equal(p.line, '2 habits left today. Keep going.');
  assert.ok(Math.abs(p.offset - (RING * 2) / 3) < 1e-9);
});

test('habitProgress words for none, fresh and all done', () => {
  assert.equal(habitProgress([], []).title, 'No habits yet.');
  assert.equal(habitProgress([], []).allDone, false);
  const one = [h('a', '1')];
  assert.equal(habitProgress(one, []).line, '1 habit to tick today.');
  assert.equal(habitProgress(one, []).offset, RING);
  const all = habitProgress(one, ['a']);
  assert.equal(all.allDone, true);
  assert.equal(all.offset, 0);
  assert.equal(all.title, 'You crushed today’s habits.');
});

test('msUntilMidnight counts to the next local midnight', () => {
  assert.equal(msUntilMidnight(new Date(2026, 11, 20, 23, 59, 0)), 60000);
  assert.equal(msUntilMidnight(new Date(2026, 11, 31, 0, 0, 0)), 86400000);
});

// 2026-12-26 is a Saturday; its week starts on Monday the 21st.
const SAT = '2026-12-26';
const old = '2026-12-01T12:00:00Z';
const school = h('school', old, { repeat_days: [1, 2, 3, 4, 5] });
const daily = h('daily', old, { repeat_days: null });
const tick = (id, day) => ({ item_id: id, check_date: day });

test('habitsOn follows the picked weekdays', () => {
  const mwf = h('mwf', old, { repeat_days: [1, 3, 5] });
  const on = (day) => habitsOn([school, daily, mwf], day).map((x) => x.id);
  assert.deepEqual(on('2026-12-25'), ['school', 'daily', 'mwf']);
  assert.deepEqual(on(SAT), ['daily']);
  assert.deepEqual(on('2026-12-29'), ['school', 'daily']);
});

test('repeat labels, choices and saved days', () => {
  assert.equal(repeatLabel(null), 'EVERY DAY');
  assert.equal(repeatLabel([5, 4, 3, 2, 1]), 'SCHOOL DAYS');
  assert.equal(repeatLabel([0, 6]), 'WEEKENDS');
  assert.equal(repeatLabel([0, 3, 1]), 'MON · WED · SUN');
  assert.equal(repeatMode(null), 'every');
  assert.equal(repeatMode([1, 2, 3, 4, 5]), 'school');
  assert.equal(repeatMode([1]), 'pick');
  assert.deepEqual(cleanDays([0, 3, 1]), [1, 3, 0]);
  assert.equal(cleanDays([0, 1, 2, 3, 4, 5, 6]), null);
  assert.equal(cleanDays(undefined), null);
});

test('nextDue and savedNote say when a habit is back', () => {
  assert.equal(nextDue(school, SAT), '2026-12-28');
  assert.equal(nextDue(h('sat', old, { repeat_days: [6] }), SAT), '2027-01-02');
  assert.equal(savedNote({ is_habit: true, repeat_days: [1, 2, 3, 4, 5] }, SAT), 'Saved. Back Monday');
  assert.equal(savedNote({ is_habit: true, repeat_days: [0] }, SAT), 'Saved. Back tomorrow');
  assert.equal(savedNote({ is_habit: true, repeat_days: null }, SAT), '');
  assert.equal(savedNote({ is_habit: false }, SAT), '');
});

test('weekGrid runs Monday to Sunday with the share done each day', () => {
  const newer = h('new', new Date(2026, 11, 24, 12).toISOString());
  const checks = [tick('school', '2026-12-21'), tick('daily', '2026-12-21'), tick('daily', '2026-12-22'), tick(null, '2026-12-23'), tick('daily', SAT)];
  const g = weekGrid([school, daily, newer], checks, SAT);
  assert.deepEqual(g.map((d) => d.letter).join(''), 'MTWTFSS');
  assert.equal(g[0].iso, '2026-12-21');
  assert.deepEqual(g.map((d) => `${d.done}/${d.total}`), ['2/2', '1/2', '1/3', '0/3', '0/3', '1/2', '0/2']);
  assert.equal(g[5].today, true);
  assert.equal(g[6].future, true);
  assert.equal(weekGrid([school], [], '2026-12-27')[0].iso, '2026-12-21'); // Sunday ends the week
});

test('habitStreak counts days, pauses on a miss and never resets', () => {
  const s = (items, pastDays, lastDay, tickedToday, today = SAT) => habitStreak(items, { pastDays, lastDay, tickedToday }, today);
  assert.deepEqual([s([daily], 5, '2026-12-25', false).label, s([daily], 5, '2026-12-25', false).paused], ['5 days', false]);
  assert.equal(s([daily], 5, '2026-12-25', true).days, 6);
  const missed = s([daily], 5, '2026-12-20', false);
  assert.equal(missed.days, 5);
  assert.equal(missed.paused, true);
  const back = s([daily], 5, '2026-12-20', true);
  assert.equal(back.days, 6);
  assert.equal(back.paused, false);
  assert.equal(s([daily], 0, null, false).paused, false);
  assert.equal(s([daily], 0, null, true).label, '1 day');
});

test('days without habits do not pause the streak', () => {
  const on = (day) => habitStreak([school], { pastDays: 5, lastDay: '2026-12-25', tickedToday: false }, day);
  assert.equal(on('2026-12-27').paused, false); // Sunday
  assert.match(on('2026-12-27').line, /safe/);
  assert.equal(on('2026-12-28').paused, false); // Monday, after a free weekend
  assert.equal(on('2026-12-29').paused, true); // Monday was missed
});

test('streak bars fill over seven days, then start over', () => {
  const bars = (n) => habitStreak([daily], { pastDays: n, lastDay: '2026-12-25', tickedToday: false }, SAT).bars;
  assert.deepEqual([0, 1, 6, 7, 8, 14].map(bars), [0, 1, 6, 7, 1, 7]);
});
