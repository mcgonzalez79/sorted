import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BADGES, knownBadges, nextBadge, progressLine } from '../src/lib/badges.js';
import { HOLIDAY_BITS, bitsFor } from '../src/lib/holidayBits.js';
import { BACKS, HAIR_COLORS, PARTS, PLAIN, SKINS, dress, isUnlocked, pack, unpack } from '../src/lib/avatar.js';
import { LOOKS, lookOf, rewardsOf, unlockLine, unlocksBetween } from '../src/lib/looks.js';

test('even levels unlock themes, odd ones avatar parts', () => {
  for (let level = 2; level <= 10; level++) {
    const got = unlocksBetween(level - 1, level);
    assert.ok(got.length, `level ${level}`);
    assert.ok(got.every((u) => u.kind === (level % 2 ? 'avatar' : 'look')), `level ${level}`);
  }
  assert.deepEqual(unlocksBetween(10, 11), []);
  assert.deepEqual(unlocksBetween(1, 3).map((u) => u.key), ['ocean', 'arcade', 'fox', 'shades']);
});

test('some avatar parts come with a badge, whatever the level', () => {
  const parts = Object.values(PARTS).flat();
  for (const x of parts) {
    assert.ok(!x.badge !== !x.level, `${x.name} needs a level or a badge, not both`);
    if (x.badge) assert.ok(BADGES.some((b) => b.key === x.badge), x.name);
  }
  assert.deepEqual(rewardsOf(['tasks-100', 'school-10']).map((u) => [u.part, u.key]), [['hat', 'grad'], ['hat', 'crown']]);
  assert.deepEqual(rewardsOf([]), []);
  const crown = PARTS.hat.find((x) => x.key === 'crown');
  assert.equal(isUnlocked(crown, 10, {}), false);
  assert.equal(isUnlocked(crown, 1, { 'tasks-100': 'x' }), true);
  assert.equal(isUnlocked(PARTS.base.find((x) => x.key === 'fox'), 3, {}), true);
});

test('unlockLine says what is next', () => {
  assert.equal(unlockLine(2), 'Unlocks: Ocean theme, Arcade theme.');
  assert.equal(unlockLine(9), 'Unlocks: Dragon, Wizard hat, Star shades.');
  assert.equal(unlockLine(11), '');
});

test('two themes are free: Pastel and Slate', () => {
  assert.deepEqual(LOOKS.filter((l) => l.level === 1).map((l) => l.key), ['pastel', 'slate']);
});

test('an unknown look falls back to the usual one', () => {
  assert.equal(lookOf(null), LOOKS[0]);
  assert.equal(lookOf('nope'), LOOKS[0]);
});

test('an avatar saves and loads, and always fits the column', () => {
  const a = { base: 'person', skin: 3, hair: 'curly', dye: 9, back: 4, hat: 'wizard', eyes: 'stars' };
  assert.deepEqual(unpack(pack(a)), a);
  for (const line of [null, '', 'crown', 'x|99|y|-1|z|q|w']) assert.deepEqual(unpack(line), PLAIN);
  const longest = (list) => Math.max(...list.map((x) => x.key.length));
  const most = Object.values(PARTS).reduce((n, list) => n + longest(list), 0) + 3 + 6; // three one-digit colors, six bars
  assert.ok(most <= 40, `${most} characters`);
  for (const list of [SKINS, HAIR_COLORS, BACKS]) assert.ok(list.length <= 10, 'colors stay one digit');
});

test('a letter wears a hat or glasses, a character both', () => {
  const hat = dress(PLAIN, { hat: 'cap' });
  assert.deepEqual([hat.hat, hat.eyes], ['cap', 'none']);
  const eyes = dress(hat, { eyes: 'shades' });
  assert.deepEqual([eyes.hat, eyes.eyes], ['none', 'shades']);
  const cat = dress(dress(eyes, { base: 'cat' }), { hat: 'crown' });
  assert.deepEqual([cat.hat, cat.eyes], ['crown', 'shades']);
  assert.equal(dress(cat, { base: 'letter' }).eyes, 'none');
});

test('badges here and in the database match', () => {
  const sql = readFileSync(new URL('../supabase/migrations/0006_more_badges.sql', import.meta.url), 'utf8');
  const inSql = [...sql.matchAll(/^ {4}\('([a-z]+-\d+)', c\./gm)].map((m) => m[1]);
  assert.deepEqual(BADGES.map((b) => b.key), inSql);
  assert.equal(progressLine(BADGES[3], { have: 12, need: 10 }), '10 of 10 tasks');
  assert.equal(progressLine(BADGES[0], undefined), '');
});

// The colors themselves: easy to read in every theme, light and dark
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, body]) => ({
  selectors: sel.split(',').map((s) => s.trim()),
  vars: Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()])),
}));

function colors(look, mode) {
  const vars = {};
  for (const { selectors, vars: v } of rules) {
    const hit = selectors.some((s) => {
      if (s.includes('data-holiday')) return false;
      const wants = s.match(/data-look='(\w+)'/)?.[1];
      if (wants && wants !== look) return false;
      if (s.includes("not([data-theme='dark'])")) return mode === 'light';
      return !s.includes("data-theme='dark'") || mode === 'dark';
    });
    if (hit && !(look === 'pastel' && selectors.every((s) => s.startsWith('[data-look]')))) Object.assign(vars, v);
  }
  const get = (name) => {
    const ref = vars[name].match(/^var\((--[\w-]+)\)$/);
    return ref ? get(ref[1]) : vars[name].toLowerCase();
  };
  return get;
}

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

for (const look of LOOKS) {
  for (const mode of ['light', 'dark']) {
    test(`${look.name} ${mode} is easy to read`, () => {
      const c = colors(look.key, mode);
      assert.equal(c('--bg'), look.bar[mode].toLowerCase(), 'status bar matches the page');
      const pairs = [['--button-ink', '--button']];
      for (const on of ['--bg', '--card']) for (const text of ['--ink', '--muted', '--link', '--good', '--danger']) pairs.push([text, on]);
      for (const p of ['--pink', '--blue', '--lavender', '--mint', '--butter', '--peach']) pairs.push(['--on-pastel', p]);
      for (const [text, on] of pairs) {
        const got = contrast(c(text), c(on));
        assert.ok(got >= 4.5, `${text} on ${on}: ${got.toFixed(2)}`);
      }
      assert.ok(contrast(c('--headline'), c('--bg')) >= 3, 'headline (large text)');
    });
  }
}

test('nextBadge picks the closest one', () => {
  const progress = { 'tasks-10': { have: 3, need: 10 }, 'school-10': { have: 9, need: 10 }, 'habits-7': { have: 7, need: 7 } };
  assert.equal(nextBadge({ 'habits-7': 'x' }, progress).key, 'school-10');
  assert.equal(nextBadge({}, {}), null);
  assert.deepEqual(knownBadges(progress).map((b) => b.key), ['tasks-10', 'school-10', 'habits-7']);
  assert.equal(nextBadge(Object.fromEntries(BADGES.map((b) => [b.key, 'x'])), progress), null);
});

test('every unlocked theme has its own shapes, and holidays win', () => {
  for (const l of LOOKS.filter((x) => !x.plain)) assert.ok(bitsFor(null, l.key).path, l.name);
  assert.equal(bitsFor(null, null), null);
  assert.equal(bitsFor({ key: 'halloween' }, 'ocean'), HOLIDAY_BITS.halloween);
});
