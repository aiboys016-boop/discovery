import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Stay from '../models/Stay.js';
import Rental from '../models/Rental.js';
import Guide from '../models/Guide.js';
import Activity from '../models/Activity.js';
import Spiritual from '../models/Spiritual.js';
import Culture from '../models/Culture.js';
import personalizedRoutes from '../routes/personalizedRoutes.js';

test('personalized responses do not share interest, radius or location results through cache', async () => {
  const priorSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-secret';
  const models = [Destination, Stay, Rental, Guide, Activity, Spiritual, Culture];
  const oldFind = models.map(m => m.find);
  const oldUser = User.findById;
  const observedDistances = [];
  const chain = values => ({ limit() { return this; }, async lean() { return values; } });
  try {
    for (const model of models) model.find = query => {
      if (model === Destination && query.location?.$near) observedDistances.push(query.location.$near.$maxDistance);
      return chain(model === Guide ? [{ name: 'Fixture guide', specialties: ['trek'], districts: ['Nainital'] }] : []);
    };
    User.findById = id => ({ select() { return this; }, async lean() { return { _id: id, interests: id === 'user-a' ? ['trek'] : ['culture'] }; } });
    const app = express(); app.use('/api/personalized', personalizedRoutes);
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    try {
      const url = `http://127.0.0.1:${server.address().port}/api/personalized/home`;
      const request = async (user, params) => {
        const token = jwt.sign({ id: user }, process.env.JWT_SECRET);
        const response = await fetch(`${url}?${params}`, { headers: { Authorization: `Bearer ${token}` } });
        assert.equal(response.status, 200);
        assert.match(response.headers.get('cache-control'), /no-store/);
        return response.json();
      };
      const a = await request('user-a', 'city=Nainital&radius=10');
      const b = await request('user-b', 'city=Nainital&radius=100');
      assert.equal(a.nearbyGuides[0].isMatchingInterest, true);
      assert.equal(b.nearbyGuides[0].isMatchingInterest, false);
      assert.deepEqual(observedDistances, [10000, 100000]);
      assert.equal(a.meta.cached, false);
      assert.equal(b.meta.cached, false);
      assert.equal('cacheKey' in b.meta, false);
      const guest = await fetch(url);
      assert.match(guest.headers.get('cache-control'), /no-store/);
      assert.equal((await guest.json()).locationSource, 'NONE');
    } finally { await new Promise(resolve => server.close(resolve)); }
  } finally {
    models.forEach((m, i) => { m.find = oldFind[i]; });
    User.findById = oldUser;
    if (priorSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = priorSecret;
  }
});
