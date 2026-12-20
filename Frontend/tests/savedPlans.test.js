import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlans, savePlan, removePlan } from '../src/utils/savedPlans.js';
const store = () => { let value = null; return { getItem: () => value, setItem: (_, next) => { value = next; } }; };
test('saves, sorts, deduplicates and removes plans', () => { const s = store(); const one = { name: 'Kempty Falls', date: '2027-02-20', path: '/destinations/kempty-falls' }; savePlan(s, one); savePlan(s, one); savePlan(s, { name: 'Nainital', date: '2027-01-01', path: '/destinations/nainital' }); assert.deepEqual(readPlans(s).map(x => x.name), ['Nainital','Kempty Falls']); assert.equal(removePlan(s, one).length, 1); });
test('rejects missing dates and unsafe paths', () => { const s = store(); assert.throws(() => savePlan(s, { name: 'A', date: '', path: '/x' })); assert.throws(() => savePlan(s, { name: 'A', date: '2027-01-01', path: '//other.site' })); });
