import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allItemsOn, dateTag, monthDays, monthStart, searchItems, groupItems, itemsOn, weekStrip, whenLabel, rangeTag, monthTag, dayTag, plannable } from '../src/lib/planner.js';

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

test('monthStart moves by whole months, across years', () => {
  assert.equal(monthStart('2026-12-31'), '2026-12-01');
  assert.equal(monthStart('2026-12-31', 1), '2027-01-01');
  assert.equal(monthStart('2027-03-31', -1), '2027-02-01');
});

test('monthDays lays the month out from Sunday, clock changes included', () => {
  const dec = monthDays('2026-12-01', []); // Dec 1 is a Tuesday
  assert.deepEqual(dec.slice(0, 3).map((d) => d && d.num), [null, null, 1]);
  assert.equal(dec.at(-1).iso, '2026-12-31');
  assert.equal(monthDays('2028-02-01', []).at(-1).iso, '2028-02-29');
  for (const m of ['2026-03-01', '2026-11-01']) assert.equal(new Set(monthDays(m, []).filter(Boolean).map((d) => d.iso)).size, m === '2026-03-01' ? 31 : 30);
});

test('monthDays dots: one per open category, at most three, mint when all is done', () => {
  const on = (day, category, extra) => task(day, { category, ...extra });
  const items = [
    on('2026-12-05', 'school'), on('2026-12-05', 'school'), on('2026-12-05', 'home', { done_at: 'x' }),
    on('2026-12-06', 'fun', { done_at: 'x' }),
    on('2026-12-07', 'school'), on('2026-12-07', 'home'), on('2026-12-07', 'fun'), on('2026-12-07', 'me'),
    on('2026-12-08', 'me', { is_habit: true }), task(null),
  ];
  const day = (n) => monthDays('2026-12-01', items).find((d) => d?.num === n);
  assert.deepEqual(day(5).dots, ['var(--blue)']);
  assert.deepEqual([day(5).open, day(5).done], [2, 1]);
  assert.deepEqual(day(6).dots, ['var(--mint)']);
  assert.equal(day(7).dots.length, 3);
  assert.deepEqual(day(8).dots, []);
});

test('allItemsOn keeps finished tasks, last', () => {
  const items = [task('2026-12-22', { done_at: 'x', due_time: '08:00' }), task('2026-12-22'), task('2026-12-22', { is_habit: true })];
  assert.deepEqual(allItemsOn(items, '2026-12-22').map((t) => !!t.done_at), [false, true]);
});

test('searchItems looks in titles, notes and emoji, in any case', () => {
  const items = [
    task('2026-12-25', { title: 'Call Grandma’s house', emoji: '☎️' }),
    task('2026-12-10', { title: 'Café visit', done_at: 'x' }),
    task('2026-12-12', { title: 'Shopping', description: 'Buy a gift for GRANDMA' }),
    task(null, { title: 'Grandma album' }),
    task(null, { title: 'Text grandma', is_habit: true }),
    task('2026-12-20', { title: 'Grandma lunch' }),
  ];
  const find = (q) => searchItems(items, q, today).map((g) => [g.key, g.results.map((r) => r.task.title)]);
  assert.deepEqual(find('grandma'), [
    ['ahead', ['Grandma lunch', 'Call Grandma’s house']], ['past', ['Shopping']], ['nodate', ['Grandma album']], ['habits', ['Text grandma']],
  ]);
  assert.deepEqual(find("grandma's call"), [['ahead', ['Call Grandma’s house']]]);
  assert.deepEqual(find('cafe'), [['past', ['Café visit']]]);
  assert.deepEqual(find('☎'), [['ahead', ['Call Grandma’s house']]]);
  assert.deepEqual(find('  '), []);
  assert.deepEqual(find('zebra'), []);
  assert.equal(searchItems(items, 'gift', today)[0].results[0].note, 'Buy a gift for GRANDMA');
  assert.equal(searchItems(items, 'shopping', today)[0].results[0].note, '');
});

test('searchItems lists earlier tasks latest first', () => {
  const items = [task('2026-12-01', { title: 'a1' }), task('2026-12-15', { title: 'a2' })];
  assert.deepEqual(searchItems(items, 'a', today)[0].results.map((r) => r.task.title), ['a2', 'a1']);
});

test('dateTag', () => {
  assert.equal(dateTag('2026-12-19', today), 'TODAY');
  assert.equal(dateTag('2026-12-25', today), 'DEC 25');
  assert.equal(dateTag('2027-01-06', today), 'JAN 6 ’27');
});
