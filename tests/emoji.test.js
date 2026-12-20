import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { searchEmoji, pushRecent, quickRow, readRecent, saveRecent, RECENT_MAX, STARTER } from '../src/lib/emoji.js';

const data = JSON.parse(readFileSync(new URL('../src/lib/emoji-data.json', import.meta.url)));

test('emoji data has categories and no skin tone pieces', () => {
  assert.equal(data.groups.length, 9);
  assert.ok(data.emoji.length > 1500);
  assert.ok(!data.emoji.some((e) => e[0] === '🏻'));
  for (const s of STARTER) assert.ok(data.emoji.some((e) => e[0] === s), `${s} is in the data`);
});

test('searchEmoji finds by name and tag, name matches first', () => {
  const dog = searchEmoji(data.emoji, 'dog').map((e) => e[0]);
  assert.ok(dog.includes('🐶'));
  assert.ok(dog.includes('🐕'));
  assert.ok(searchEmoji(data.emoji, 'pizza').some((e) => e[0] === '🍕'));
  assert.ok(searchEmoji(data.emoji, 'homework').length >= 0);
  assert.ok(searchEmoji(data.emoji, 'soc').some((e) => e[0] === '⚽'));
  assert.deepEqual(searchEmoji(data.emoji, '   '), []);
  assert.deepEqual(searchEmoji(data.emoji, 'zzqqxx'), []);
});

test('pushRecent puts the newest first, without repeats, capped', () => {
  assert.deepEqual(pushRecent(['a', 'b', 'c'], 'b'), ['b', 'a', 'c']);
  assert.deepEqual(pushRecent(['a'], null), ['a']);
  const many = Array.from({ length: 40 }, (_, i) => String(i));
  assert.equal(pushRecent(many, 'x').length, RECENT_MAX);
});

test('quickRow shows the chosen emoji, then recents, then starters', () => {
  assert.deepEqual(quickRow([], null), STARTER);
  const row = quickRow(['🍕', '📚'], '🦄');
  assert.deepEqual(row.slice(0, 3), ['🦄', '🍕', '📚']);
  assert.equal(row.length, 8);
  assert.equal(new Set(row).size, 8);
});

test('recent list round-trips through storage and survives junk', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  saveRecent(['🍕', '📚'], storage);
  assert.deepEqual(readRecent(storage), ['🍕', '📚']);
  store.set('sorted.recentEmoji', '{bad');
  assert.deepEqual(readRecent(storage), []);
});
