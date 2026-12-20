import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isoDay, addDays, daysFrom, dueLabel, isLate } from '../src/lib/dates.js';
import { sortTasks, filterTasks } from '../src/lib/sortTasks.js';

const today = '2026-12-20'; // a Sunday

test('isoDay uses the local calendar day', () => {
  assert.equal(isoDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('addDays crosses months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('daysFrom', () => {
  assert.equal(daysFrom(today, '2026-12-25'), 5);
  assert.equal(daysFrom(today, '2026-12-17'), -3);
});

test('dueLabel', () => {
  assert.equal(dueLabel(null, today), '');
  assert.equal(dueLabel('2026-12-20', today), 'TODAY');
  assert.equal(dueLabel('2026-12-21', today), 'TOMORROW');
  assert.equal(dueLabel('2026-12-19', today), 'YESTERDAY');
  assert.equal(dueLabel('2026-12-25', today), 'FRI');
  assert.equal(dueLabel('2026-12-17', today), 'WAS THU');
  assert.equal(dueLabel('2026-12-31', today), 'DEC 31');
  assert.equal(dueLabel('2027-01-15', today), 'JAN 15, 2027');
});

test('isLate', () => {
  assert.equal(isLate('2026-12-19', today), true);
  assert.equal(isLate('2026-12-20', today), false);
  assert.equal(isLate(null, today), false);
});

const items = [
  { id: 'a', due_date: '2026-12-22', category: 'school', created_at: '1', done_at: null },
  { id: 'b', due_date: null, category: 'home', created_at: '2', done_at: null },
  { id: 'c', due_date: '2026-12-18', category: 'school', created_at: '3', done_at: null },
  { id: 'd', due_date: '2026-12-22', category: 'fun', created_at: '4', done_at: null },
  { id: 'e', due_date: '2026-12-10', category: 'me', created_at: '5', done_at: '2026-12-11T10:00:00Z' },
  { id: 'f', due_date: null, category: 'me', created_at: '6', done_at: '2026-12-15T10:00:00Z' },
];

test('to-do list: soonest first, undated last, newest first among ties', () => {
  const todo = sortTasks(filterTasks(items, { status: 'todo', category: 'all' }), false);
  assert.deepEqual(todo.map((t) => t.id), ['c', 'd', 'a', 'b']);
});

test('done list: most recently finished first', () => {
  const done = sortTasks(filterTasks(items, { status: 'done', category: 'all' }), true);
  assert.deepEqual(done.map((t) => t.id), ['f', 'e']);
});

test('category filter', () => {
  const school = filterTasks(items, { status: 'todo', category: 'school' });
  assert.deepEqual(school.map((t) => t.id).sort(), ['a', 'c']);
});

test('every-day tasks stay in To do even if they have a done_at', () => {
  const list = [
    { id: 'h', is_habit: true, due_date: null, category: 'me', done_at: '2026-12-01T00:00:00Z' },
    { id: 't', is_habit: false, due_date: null, category: 'me', done_at: null },
  ];
  assert.deepEqual(filterTasks(list, { status: 'todo', category: 'all' }).map((t) => t.id), ['h', 't']);
  assert.deepEqual(filterTasks(list, { status: 'done', category: 'all' }).map((t) => t.id), []);
});
