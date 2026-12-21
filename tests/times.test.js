import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timeLabel, byTime } from '../src/lib/dates.js';
import { sortTasks } from '../src/lib/sortTasks.js';
import { groupItems, whenLabel } from '../src/lib/planner.js';
import { todayTasks } from '../src/lib/today.js';

const today = '2026-12-21';
let n = 0;
const task = (due_date, due_time = null, extra = {}) => ({
  id: `t${++n}`, title: `Task ${n}`, due_date, due_time, category: null, is_habit: false, done_at: null,
  created_at: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, ...extra,
});

test('timeLabel shows a 12-hour time', () => {
  assert.equal(timeLabel('15:30:00'), '3:30 PM');
  assert.equal(timeLabel('00:05'), '12:05 AM');
  assert.equal(timeLabel('12:00:00'), '12:00 PM');
  assert.equal(timeLabel('09:00'), '9:00 AM');
  assert.equal(timeLabel(null), '');
});

test('byTime puts timed tasks first, earliest first, and anytime last', () => {
  const list = [task(today), task(today, '18:00:00'), task(today, '07:15:00')];
  assert.deepEqual(list.sort(byTime).map((t) => t.due_time), ['07:15:00', '18:00:00', null]);
  assert.equal(byTime(task(today, '08:00'), task(today, '08:00:00')), 0);
});

test('the Tasks list orders a day by time', () => {
  const late = task(today, '20:00:00');
  const any = task(today);
  const early = task(today, '08:00:00');
  const tomorrow = task('2026-12-22', '06:00:00');
  assert.deepEqual(sortTasks([tomorrow, any, late, early], false), [early, late, any, tomorrow]);
});

test('Today lists what is due by time', () => {
  const any = task(today);
  const pm = task(today, '16:00:00');
  const am = task(today, '09:30:00');
  assert.deepEqual(todayTasks([any, pm, am], today).due, [am, pm, any]);
});

test('the Planner orders a day by time and labels it', () => {
  const any = task(today);
  const pm = task(today, '16:00:00');
  const am = task(today, '09:30:00');
  const g = groupItems([any, pm, am], today).find((x) => x.key === 'today');
  assert.deepEqual(g.items, [am, pm, any]);
  assert.equal(whenLabel(today, today, '16:00:00'), '4:00 PM');
  assert.equal(whenLabel(today, today, null), 'ANYTIME');
  assert.equal(whenLabel('2026-12-24', today, '16:00:00'), 'THU');
});
