import test from 'node:test';
import assert from 'node:assert/strict';
import { publicPartnerExperience } from '../services/partnerExperience.js';
test('public experience maps information without leaking private partner data', () => {
 const row = publicPartnerExperience({ _id: '1', slug: 'walk', title: 'Valley walk', district: 'Nainital', pricing: { amount: 1200, unit: 'person', currency: 'INR', provenance: 'PARTNER_CLAIMED' }, ownerUser: 'secret', verificationNotes: 'private', partner: 'private' });
 assert.equal(row.name, 'Valley walk'); assert.equal(row.price.amount, 1200); assert.equal(row.price.provenance, 'PARTNER_CLAIMED');
 for (const key of ['ownerUser','verificationNotes','partner']) assert.equal(key in row, false);
});

test('activity endpoints include only active public partner experiences', async () => {
 const { default: Activity } = await import('../models/Activity.js');
 const { default: PartnerListing } = await import('../models/PartnerListing.js');
 const { getActivities, getActivityBySlug } = await import('../controllers/activityController.js');
 const old = [Activity.find, Activity.findOne, PartnerListing.find, PartnerListing.findOne];
 const queries = []; const selected = [];
 const partner = { _id: 'p1', title: 'Haldwani trek', slug: 'haldwani-trek', district: 'Nainital', pricing: { amount: 500, unit: 'person' }, ownerUser: 'private' };
 const chain = value => ({ select(fields) { selected.push(fields); return this; }, async lean() { return value; } });
 const response = () => ({ statusCode: 200, status(n) { this.statusCode = n; return this; }, json(body) { this.body = body; return this; } });
 try {
  Activity.find = () => chain([{ name: 'Existing activity', slug: 'existing' }]);
  PartnerListing.find = query => { queries.push(query); return chain([partner]); };
  Activity.findOne = () => chain(null);
  PartnerListing.findOne = query => { queries.push(query); return chain(partner); };
  const list = response(); await getActivities({ query: {} }, list);
  assert.equal(list.statusCode, 200); assert.equal(list.body.total, 2); assert.equal(list.body.data[0].name, 'Haldwani trek'); assert.equal('ownerUser' in list.body.data[0], false);
  const detail = response(); await getActivityBySlug({ params: { slug: 'haldwani-trek' } }, detail);
  assert.equal(detail.body.data.name, 'Haldwani trek');
  for (const query of queries) { assert.equal(query.status, 'ACTIVE'); assert.equal(query.isActive, true); assert.deepEqual(query.listingType.$in, ['Activity', 'Experience', 'MultiDayTrip']); }
  assert.ok(selected.every(fields => !fields.includes('ownerUser')));
 } finally { [Activity.find, Activity.findOne, PartnerListing.find, PartnerListing.findOne] = old; }
});
