import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cheer, levelInfo, levelStart, titleOf } from '../src/lib/levels.js';

test('levels start further apart as they go up', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(levelStart), [0, 100, 250, 450, 700, 1000]);
});

test('levelInfo knows the level, how far in and how far to go', () => {
  assert.deepEqual(levelInfo(0), {
    xp: 0, level: 1, title: 'Rookie Planner', nextTitle: 'List Maker', into: 0, span: 100, toGo: 100, share: 0,
  });
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  const l = levelInfo(575);
  assert.deepEqual([l.level, l.title, l.nextTitle, l.into, l.span, l.toGo, l.share], [4, 'Task Ninja', 'Day Boss', 125, 250, 125, 0.5]);
});

test('the top title stays from level 10 on', () => {
  assert.equal(titleOf(10), 'Sorted Legend');
  assert.equal(titleOf(25), 'Sorted Legend');
  assert.equal(levelInfo(levelStart(9)).nextTitle, 'Sorted Legend');
  assert.equal(levelInfo(levelStart(10)).nextTitle, 'Level 11');
});

test('cheer says what a tick earned', () => {
  assert.equal(cheer(10, false), '+10 XP · NICE WORK');
  assert.equal(cheer(30, true), '+30 XP · ALL HABITS DONE');
  assert.equal(cheer(0, false), 'NICE WORK');
});
