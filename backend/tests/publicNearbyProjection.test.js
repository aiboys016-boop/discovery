import test from 'node:test';
import assert from 'node:assert/strict';
import { projectNearbyResults } from '../services/publicNearbyProjection.js';

test('nearby public projection excludes private and unreviewed fields and inactive or distant records', () => {
  const source = { nearbyRentals: [
    { _id:'1', name:'Fixture', city:'Nainital', distanceKm:5, phone:'private', owner:'secret', email:'secret', vehicles:[{phone:'secret'}], isVerified:true, price:500, status:'active' },
    { _id:'2', name:'Hidden', status:'pending', distanceKm:1 },
    { _id:'3', name:'Suspended', isActive:false },
    { _id:'4', name:'Far away', distanceKm:60 },
    { _id:'5', name:'Unknown distance', district:'Nainital' }
  ], extraPrivateField:'not public' };
  const out = projectNearbyResults(source, 25);
  assert.deepEqual(out.nearbyRentals.map(x => x._id), ['1', '5']);
  assert.equal(out.nearbyRentals[0].distanceText, '5 km away (straight line)');
  assert.equal(out.nearbyRentals[1].distanceText, 'Distance not available');
  for (const forbidden of ['phone','owner','email','vehicles','isVerified','price','status']) assert.equal(forbidden in out.nearbyRentals[0], false);
  assert.equal('extraPrivateField' in out, false);
  assert.deepEqual(out.nearbyStays, []);
});
