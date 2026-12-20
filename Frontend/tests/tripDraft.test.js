import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTripDraft } from '../src/utils/tripDraft.js';

test('creates the requested number of days without inventing a route or stay', () => {
  const draft = buildTripDraft({ destination: 'Adi Kailash', origin: 'Moradabad', days: '7', travelers: '2', budget: '' });
  assert.equal(draft.origin, 'Moradabad');
  assert.equal(draft.destination, 'Adi Kailash');
  assert.equal(draft.outline.length, 7);
  assert.equal(draft.budget, null);
  assert.ok(!('route' in draft) && !('stay' in draft));
});
test('uses the entered budget and supports a single day', () => {
  const draft = buildTripDraft({ destination: 'Chopta', origin: 'Delhi', days: 1, travelers: 3, budget: 18000 });
  assert.equal(draft.budget, 18000);
  assert.equal(draft.outline[0].title, 'Plan your day');
});
test('rejects missing and invalid essential details', () => {
  const valid = { destination: 'Chopta', origin: 'Delhi', days: 2, travelers: 1, budget: '' };
  for (const invalid of [{ origin: '' }, { destination: ' ' }, { days: 0 }, { days: 15 }, { days: 1.5 }, { travelers: 0 }, { travelers: 21 }, { budget: -1 }]) {
    assert.throws(() => buildTripDraft({ ...valid, ...invalid }));
  }
});
