import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todayTasks, todayProgress, greeting, dayTag, firstName } from '../src/lib/today.js';

const T = '2026-12-20';
const local = (h) => new Date(2026, 11, 20, h).toISOString();
const t = (id, extra = {}) => ({ id, title: id, is_habit: false, due_date: null, done_at: null, created_at: '2026-12-01T00:00:00Z', ...extra });

test('todayTasks sorts tasks into late, due today and done today', () => {
  const items = [
    t('late2', { due_date: '2026-12-18' }),
    t('late1', { due_date: '2026-12-10' }),
    t('due', { due_date: T }),
    t('future', { due_date: '2026-12-21' }),
    t('undated', {}),
    t('doneToday', { due_date: T, done_at: local(9) }),
    t('lateDoneToday', { due_date: '2026-12-19', done_at: local(10) }),
    t('doneYesterday', { due_date: '2026-12-19', done_at: new Date(2026, 11, 19, 9).toISOString() }),
    t('habit', { is_habit: true }),
  ];
  const r = todayTasks(items, T);
  assert.deepEqual(r.late.map((x) => x.id), ['late1', 'late2']);
  assert.deepEqual(r.due.map((x) => x.id), ['due']);
  assert.deepEqual(r.done.map((x) => x.id), ['lateDoneToday', 'doneToday']);
});

test('todayProgress counts tasks and habits together', () => {
  const plate = { late: [t('a')], due: [t('b'), t('c')], done: [t('d')] };
  const habits = [t('h1', { is_habit: true }), t('h2', { is_habit: true })];
  const p = todayProgress(plate, habits, ['h1']);
  assert.equal(p.total, 6);
  assert.equal(p.finished, 2);
  assert.equal(p.headline, '4 things left today.');
  assert.equal(todayProgress({ late: [], due: [t('b')], done: [] }, [], []).headline, '1 thing left today.');
  assert.equal(todayProgress({ late: [], due: [], done: [t('d')] }, habits, ['h1', 'h2']).headline, 'All sorted for today.');
  assert.equal(todayProgress({ late: [], due: [], done: [] }, [], []).headline, 'A free day.');
});

test('greeting changes with the time of day', () => {
  assert.equal(greeting('Maya', new Date(2026, 11, 20, 8)), 'Morning, Maya.');
  assert.equal(greeting('Maya', new Date(2026, 11, 20, 14)), 'What’s up, Maya.');
  assert.equal(greeting('Maya', new Date(2026, 11, 20, 20)), 'Evening, Maya.');
  assert.equal(greeting('', new Date(2026, 11, 20, 2)), 'Up late.');
});

test('dayTag and firstName', () => {
  assert.equal(dayTag('2026-12-19'), 'SAT · DEC 19');
  assert.equal(firstName('maya.g@example.com'), 'Maya');
  assert.equal(firstName(''), '');
});
