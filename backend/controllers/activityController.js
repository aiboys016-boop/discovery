import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import PartnerListing from '../models/PartnerListing.js';
import { createController } from './factoryController.js';
import { buildQuery } from '../utils/queryHelper.js';
import { publicPartnerExperience } from '../services/partnerExperience.js';

const activityController = createController(Activity, false);
const types = ['Activity', 'Experience', 'MultiDayTrip'];
const publicFields = 'title slug category district city location description images pricing amenities';
const partnerBase = { listingType: { $in: types }, status: 'ACTIVE', isActive: true };

export const getActivities = async (req, res) => {
  try {
    const query = buildQuery(req.query, false);
    const partnerQuery = { ...partnerBase, ...query };
    if (partnerQuery.name) { partnerQuery.title = partnerQuery.name; delete partnerQuery.name; }
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(1000, Math.max(1, Number.parseInt(req.query.limit, 10) || 1000));
    const [curated, partners] = await Promise.all([
      Activity.find(query).lean(),
      PartnerListing.find(partnerQuery).select(publicFields).lean()
    ]);
    const combined = [...partners.map(publicPartnerExperience), ...curated];
    return res.status(200).json({ success: true, count: Math.min(limit, Math.max(0, combined.length - (page - 1) * limit)), total: combined.length, data: combined.slice((page - 1) * limit, page * limit) });
  } catch (error) {
    console.error('[activities] Unable to load listings:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load activities.' });
  }
};
export const getActivityBySlug = async (req, res) => {
  try {
    const id = req.params.slug;
    const byId = mongoose.isValidObjectId(id);
    const curated = await Activity.findOne(byId ? { $or: [{ slug: id }, { _id: id }] } : { slug: id }).lean();
    if (curated) return res.json({ success: true, data: curated });
    const partner = await PartnerListing.findOne({ ...partnerBase, ...(byId ? { $or: [{ slug: id }, { _id: id }] } : { slug: id }) }).select(publicFields).lean();
    if (partner) return res.json({ success: true, data: publicPartnerExperience(partner) });
    return res.status(404).json({ success: false, message: 'Activity not found.' });
  } catch (error) {
    console.error('[activities] Unable to load activity:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load activity.' });
  }
};
export const createActivity = activityController.create;
export const updateActivity = activityController.update;
export const deleteActivity = activityController.remove;
