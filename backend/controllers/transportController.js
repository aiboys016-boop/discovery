import Transport from '../models/Transport.js';
import { parsePlace, escapeRegex, travelsForward, publicCorridorRecord } from '../services/corridorSearch.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to load static seed data if DB collection is not yet populated
const loadSeedTransports = () => {
  try {
    const seedPath = path.join(__dirname, '../seed/transports.json');
    if (fs.existsSync(seedPath)) {
      const data = fs.readFileSync(seedPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error loading static seed transports:', err);
  }
  return [];
};

/**
 * @desc Get all verified transports with optional filters
 * @route GET /api/transports
 * @access Public
 */
export const getTransports = async (req, res) => {
  try {
    const { mode, routingType, origin, destination } = req.query;
    const filter = {};

    if (mode) filter.mode = new RegExp(mode, 'i');
    if (routingType) filter.routingType = routingType;
    if (origin) filter['origin.name'] = new RegExp(origin, 'i');
    if (destination) filter['destination.name'] = new RegExp(destination, 'i');

    let transports = await Transport.find(filter).lean();

    // If MongoDB doesn't have records yet, fallback to seed file
    if (!transports || transports.length === 0) {
      const seedData = loadSeedTransports();
      transports = seedData.filter(item => {
        if (mode && !new RegExp(mode, 'i').test(item.mode)) return false;
        if (routingType && item.routingType !== routingType) return false;
        if (origin && !new RegExp(origin, 'i').test(item.origin.name)) return false;
        if (destination && !new RegExp(destination, 'i').test(item.destination.name)) return false;
        return true;
      });
    }

    res.status(200).json({
      success: true,
      count: transports.length,
      data: transports
    });
  } catch (error) {
    console.error('getTransports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve transport registry records',
      error: error.message
    });
  }
};

/** Search informational taxi/shared-jeep corridors in the direction requested.
 * Results are catalog records, not live availability, quotes or bookings. */
export const getCorridorTransports = async (req, res) => {
  const from = parsePlace(req.query.from);
  const to = parsePlace(req.query.to);
  if (!from || !to || from.toLocaleLowerCase('en-IN') === to.toLocaleLowerCase('en-IN')) {
    return res.status(400).json({ success: false, message: 'Enter different origin and destination names (2–80 characters each).' });
  }
  const pattern = value => new RegExp(`^${escapeRegex(value)}$`, 'i');
  const fromMatch = pattern(from), toMatch = pattern(to);
  const fields = match => ({ $or: [{ 'origin.name': match }, { 'destination.name': match }, { stops: match }] });
  try {
    // Bound the candidate scan. Direction is verified after retrieval because
    // a MongoDB $all match cannot establish the order of stops.
    const candidates = await Transport.find({ mode: { $in: ['Taxi', 'Shared Jeep'] }, $and: [fields(fromMatch), fields(toMatch)] })
      .select('mode operator origin.name destination.name stops source lastChecked')
      .limit(201).lean();
    const truncated = candidates.length > 200;
    const data = candidates.slice(0, 200).filter(item => travelsForward(item, from, to)).map(publicCorridorRecord);
    return res.status(200).json({ success: true, count: data.length, data, meta: { informational: true, availability: 'UNKNOWN', truncated, message: 'Catalog information only. No live availability, fare, quote or booking is confirmed.' } });
  } catch (error) {
    console.error('getCorridorTransports error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to search transport routes right now.' });
  }
};
