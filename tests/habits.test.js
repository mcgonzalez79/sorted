import { test } from 'node:test';
import assert from 'node:assert/strict';
import { habitList, habitProgress, msUntilMidnight, RING } from '../src/lib/habits.js';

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
