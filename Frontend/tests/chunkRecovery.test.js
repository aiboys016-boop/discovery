import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldReloadChunk } from '../src/utils/chunkRecovery.js';

test('reloads once and prevents a loop, then permits a later retry', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.equal(shouldReloadChunk(storage, 100_000), true);
  assert.equal(shouldReloadChunk(storage, 100_001), false);
  assert.equal(shouldReloadChunk(storage, 160_001), true);
});
test('does not risk a loop when storage is unavailable', () => {
  assert.equal(shouldReloadChunk({ getItem() { throw new Error('blocked'); } }), false);
});
