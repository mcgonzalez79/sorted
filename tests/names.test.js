import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameFromEmail, initialOf, cleanName, isDefaultName, NAME_MAX } from '../src/lib/names.js';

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

test('cleanName trims, squeezes spaces and caps the length', () => {
  assert.equal(cleanName('  Maya   G  '), 'Maya G');
  assert.equal(cleanName('   '), '');
  assert.equal([...cleanName('x'.repeat(60))].length, NAME_MAX);
});

test('isDefaultName spots the name made from the email', () => {
  assert.equal(isDefaultName('Maya.G', 'maya.g@example.com'), true); // what the database trigger makes
  assert.equal(isDefaultName('Maya.g', 'maya.g@example.com'), true);
  assert.equal(isDefaultName('maya.g@example.com', 'maya.g@example.com'), true);
  assert.equal(isDefaultName('', 'maya.g@example.com'), true);
  assert.equal(isDefaultName('Maya', 'maya.g@example.com'), false);
  assert.equal(isDefaultName('Captain M', 'maya.g@example.com'), false);
});
