import test from 'node:test';
import assert from 'node:assert/strict';
import Stay from '../models/Stay.js';
import Rental from '../models/Rental.js';
import Guide from '../models/Guide.js';
import PartnerListing from '../models/PartnerListing.js';
import { getPublicStays, getPublicRentals, getPublicGuides } from '../services/marketplaceService.js';

test('legacy catalog data does not automatically become verified and partner prices preserve units', async () => {
  const models = [Stay, Rental, Guide, PartnerListing];
  const old = models.map(model => model.find);
  const chain = data => ({ populate() { return this; }, async lean() { return data; } });
  try {
    Stay.find = () => chain([{ _id:'s', name:'Fixture stay', price:{amount:600} }]);
    Rental.find = () => chain([{ _id:'r', name:'Fixture rental', vehicles:[{name:'Scooter', pricePerDay:500}] }]);
    Guide.find = () => chain([{ _id:'g', name:'Fixture guide', pricePerDay:700 }]);
    PartnerListing.find = query => {
      const types = query.listingType.$in;
      if (types.includes('Rental')) return chain([{ _id:'pr', status:'ACTIVE', title:'Partner vehicle', district:'Nainital', pricing:{amount:300, unit:'person', provenance:'PARTNER_CLAIMED'} }]);
      if (types.includes('Guide')) return chain([{ _id:'pg', status:'ACTIVE', title:'Partner guide', district:'Nainital', pricing:{amount:400, unit:'trip', provenance:'PARTNER_CLAIMED'} }]);
      return chain([]);
    };
    const stay = (await getPublicStays()).find(x => x._id === 's');
    assert.equal(stay.price.provenance, 'UNKNOWN'); assert.equal(stay.isVerified, false); assert.equal(stay.category, 'Stay');
    const rentals = await getPublicRentals();
    const rental = rentals.find(x => x._id === 'r');
    assert.equal(rental.price.provenance, 'UNKNOWN'); assert.equal(rental.isVerified, false);
    const partnerRental = rentals.find(x => x._id === 'pr');
    assert.equal(partnerRental.price.unit, 'person'); assert.equal(partnerRental.pricePerDay, null); assert.match(partnerRental.priceDisplay, /person/);
    const guides = await getPublicGuides();
    const guide = guides.find(x => x._id === 'g');
    assert.equal(guide.verifiedByGovt, false); assert.equal(guide.isVerified, false); assert.equal(guide.price.provenance, 'UNKNOWN'); assert.equal(guide.sourceName, null);
    const partnerGuide = guides.find(x => x._id === 'pg');
    assert.equal(partnerGuide.verifiedByGovt, false); assert.equal(partnerGuide.pricePerDay, null); assert.match(partnerGuide.priceDisplay, /trip/); assert.deepEqual(partnerGuide.languages, []);
  } finally { models.forEach((model,i) => { model.find = old[i]; }); }
});
