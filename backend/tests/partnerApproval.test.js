import test from 'node:test';
import assert from 'node:assert/strict';
import Partner from '../models/Partner.js';
import User from '../models/User.js';
import PartnerListing from '../models/PartnerListing.js';
import { registerPartner } from '../controllers/partner/partnerProfileController.js';
import { resolvePartnerForUser } from '../controllers/partner/partnerHelpers.js';
import { approvePartnerProfile, verifyListing, activateListing } from '../controllers/adminVerificationController.js';

const response = () => ({ statusCode: 200, status(n) { this.statusCode = n; return this; }, json(body) { this.body = body; return this; } });
const id = '507f1f77bcf86cd799439011';

test('partner signup starts pending and profile lookup does not auto-create', async () => {
  const oldFind = Partner.findOne, oldCreate = Partner.create, oldUpdate = User.findByIdAndUpdate;
  let created;
  try {
    Partner.findOne = async () => null;
    Partner.create = async payload => { created = payload; return payload; };
    User.findByIdAndUpdate = async () => null;
    const res = response();
    await registerPartner({ user:{_id:id, role:'user'}, body:{businessName:'Fixture',partnerType:'VehicleRental',contactPerson:'  Fixture Person  ',serviceCategories:['Scooters'],phone:'fixture',email:'fixture@example.test',district:'Nainital'} }, res);
    assert.equal(res.statusCode, 201); assert.equal(created.status, 'PENDING_APPROVAL'); assert.equal(created.verificationStatus, 'DRAFT'); assert.equal(created.contactPerson, 'Fixture Person'); assert.deepEqual(created.serviceCategories, ['Scooters']);
    created = undefined;
    assert.equal(await resolvePartnerForUser({_id:id,role:'admin',email:'admin@example.test'}), null);
    assert.equal(created, undefined);
  } finally { Partner.findOne=oldFind; Partner.create=oldCreate; User.findByIdAndUpdate=oldUpdate; }
});

test('approval requires a note and atomically records pending-to-approved decision', async () => {
  const old = Partner.findOneAndUpdate; let captured;
  try {
    Partner.findOneAndUpdate = (query, update, options) => { captured = {query,update,options}; return { async select() { return { _id:id, status:'APPROVED' }; } }; };
    const invalid = response(); await approvePartnerProfile({params:{id},body:{reason:'no'},user:{_id:id}}, invalid); assert.equal(invalid.statusCode,400); assert.equal(captured,undefined);
    const ok = response(); await approvePartnerProfile({params:{id},body:{reason:'Reviewed documents'},user:{_id:id}}, ok);
    assert.equal(ok.statusCode,200); assert.equal(captured.query.status,'PENDING_APPROVAL'); assert.equal(captured.update.$set.status,'APPROVED'); assert.equal(captured.update.$set.approvalReview.reviewedBy,id); assert.equal(captured.update.$set.approvalReview.reason,'Reviewed documents');
    Partner.findOneAndUpdate = () => ({ async select() { return null; } });
    const conflict = response(); await approvePartnerProfile({params:{id},body:{reason:'Reviewed documents'},user:{_id:id}}, conflict); assert.equal(conflict.statusCode,409);
  } finally { Partner.findOneAndUpdate=old; }
});

test('listing verify and activation reject a partner who is not approved', async () => {
  const oldListing = PartnerListing.findById, oldPartner = Partner.findById;
  try {
    PartnerListing.findById = async () => ({ partner:id, status:'PENDING_VERIFICATION' });
    Partner.findById = () => ({ select() { return this; }, async lean() { return {status:'PENDING_APPROVAL'}; } });
    for (const action of [verifyListing, activateListing]) {
      const res=response(); await action({params:{id},body:{},user:{_id:id}},res); assert.equal(res.statusCode,409);
    }
  } finally { PartnerListing.findById=oldListing; Partner.findById=oldPartner; }
});
