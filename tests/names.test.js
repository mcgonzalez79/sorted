import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameFromEmail, initialOf } from '../src/lib/names.js';

test('nameFromEmail capitalizes the part before @', () => {
  assert.equal(nameFromEmail('maya.g@example.com'), 'Maya.g');
  assert.equal(nameFromEmail(''), '');
});

test('initialOf takes the first letter, or ? when there is no name', () => {
  assert.equal(initialOf(' maya'), 'M');
  assert.equal(initialOf('Émile'), 'É');
  assert.equal(initialOf('🦊 Fox'), '🦊');
  assert.equal(initialOf(''), '?');
});
