import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pullDistance } from '../src/lib/refresh.js';

test('the pull indicator lags behind the finger and stops at a limit', () => {
  assert.equal(pullDistance(-20), 0);
  assert.equal(pullDistance(0), 0);
  assert.equal(pullDistance(100), 50);
  assert.equal(pullDistance(140), 70);
  assert.equal(pullDistance(1000), 110);
});
