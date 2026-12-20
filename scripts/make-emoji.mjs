// Builds src/lib/emoji-data.json for the emoji picker (milestone 5) from emojibase-data.
// Run with `npm run emoji` after updating emojibase-data. The output is committed, so the
// app itself has no runtime dependency, and the picker loads it only when it opens.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const compact = require('emojibase-data/en/compact.json');
const full = require('emojibase-data/en/data.json');

// Emoji 15.0 and older: shown properly on iOS 16.4+ and current Android phones.
const MAX_VERSION = 15;
const version = new Map(full.map((e) => [e.hexcode, e.version]));

// The picker's categories, in emojibase group order (2 = skin tone components, left out).
const GROUPS = [
  { id: 0, key: 'smileys', label: 'Smileys' },
  { id: 1, key: 'people', label: 'People' },
  { id: 3, key: 'nature', label: 'Animals & nature' },
  { id: 4, key: 'food', label: 'Food & drink' },
  { id: 6, key: 'activities', label: 'Activities' },
  { id: 5, key: 'travel', label: 'Travel & places' },
  { id: 7, key: 'objects', label: 'Objects' },
  { id: 8, key: 'symbols', label: 'Symbols' },
  { id: 9, key: 'flags', label: 'Flags' },
];
const index = new Map(GROUPS.map((g, i) => [g.id, i]));

const emoji = compact
  .filter((e) => index.has(e.group) && (version.get(e.hexcode) ?? 99) <= MAX_VERSION)
  .sort((a, b) => index.get(a.group) - index.get(b.group) || a.order - b.order)
  .map((e) => {
    // Search words: the name plus its tags, lower case, without repeats.
    const words = [...new Set([...e.label.toLowerCase().split(/[\s:,]+/), ...(e.tags || [])])].filter(Boolean);
    return [e.unicode, e.label, words.join(' '), index.get(e.group)];
  });

const out = { groups: GROUPS.map(({ key, label }) => ({ key, label })), emoji };
writeFileSync(new URL('../src/lib/emoji-data.json', import.meta.url), JSON.stringify(out));
console.log(`${emoji.length} emoji written`);
