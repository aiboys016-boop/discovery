/**
 * Discovery Uttarakhand — Personalized Location Routes
 * GET /api/personalized/home
 * GET /api/personalized/nearby
 */

import express from 'express';
import { getPersonalizedHome, getPersonalizedNearby } from '../controllers/personalizedController.js';

const router = express.Router();

// Prevent intermediaries and browsers from storing location-based responses.
router.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});

router.get('/home', getPersonalizedHome);
router.get('/nearby', getPersonalizedNearby);

export default router;
