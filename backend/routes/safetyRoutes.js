import express from 'express';
import { 
  evaluateAltitudeSafety, 
  checkRoadSafetyAndReroute, 
  getActiveIncidents, 
  getWomenVerifiedStays 
} from '../controllers/safetyController.js';

const router = express.Router();

// Dispatch is unavailable until an actual, independently verified service exists.
const unavailable = (_req, res) => res.status(503).json({ success: false, message: 'Emergency dispatch is unavailable. In India, call 112 directly.' });
router.post('/trigger', unavailable);

// Altitude Sickness Guard (>3000m)
router.post('/altitude-check', evaluateAltitudeSafety);

// Landslide & Detour Reroute
router.post('/reroute-check', checkRoadSafetyAndReroute);
router.get('/incidents', getActiveIncidents);

// Women Solo Safety Layer
router.get('/women-stays', getWomenVerifiedStays);
router.post('/women-sos', unavailable);

export default router;
