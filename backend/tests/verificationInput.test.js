import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import routes from '../routes/verificationRoutes.js';
import PartnerListing from '../models/PartnerListing.js';

test('listing verification rejects malformed IDs and hides backend error details', async () => {
  const originalFindById = PartnerListing.findById;
  let calls = 0;
  PartnerListing.findById = () => {
    calls += 1;
    return { populate: async () => { throw new Error('internal diagnostic should not be public'); } };
  };
  const app = express();
  app.use('/api/verification', routes);
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api/verification`;
  try {
    for (const path of ['/inspect/listing/invalid-test', '/qr/listing/invalid-test']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 400);
      assert.equal((await response.json()).message, 'Invalid listing identifier.');
    }
    assert.equal(calls, 0, 'malformed IDs must not hit the database');
    const response = await fetch(base + '/inspect/listing/507f1f77bcf86cd799439011');
    assert.equal(response.status, 500);
    const payload = await response.json();
    assert.equal(payload.message, 'Verification service unavailable. Please try again later.');
    assert.doesNotMatch(JSON.stringify(payload), /internal diagnostic/);
  } finally {
    PartnerListing.findById = originalFindById;
    await new Promise(resolve => server.close(resolve));
  }
});
