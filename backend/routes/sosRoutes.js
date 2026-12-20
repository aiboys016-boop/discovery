import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  getActiveAlerts,
  getAlertById,
  updateAlertStatus,
  cancelSos
} from '../controllers/sosController.js';

const router = express.Router();

// Emergency SOS trigger rate limiter to prevent denial-of-service on dispatch grid
const sosLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: process.env.NODE_ENV === 'test' ? 1000 : 15,
  message: {
    success: false,
    message: 'Too many SOS requests. Please call emergency hotline 1070 or 112 directly.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Trigger SOS Beacon
router.post('/trigger', sosLimiter, (_req, res) => res.status(503).json({ success: false, message: 'Emergency dispatch is unavailable. In India, call 112 directly.' }));

// Get Active Alerts for Rescue Ops
router.get('/active', protect, adminOnly, getActiveAlerts);

// Get Nearby Rescue Posts & Helplines
// The seeded directory is not verified; do not present it as an emergency service.
router.get('/nearby-rescue-posts', (_req, res) => res.status(503).json({ success: false, message: 'Rescue directory is unavailable. In India, call 112 directly.' }));

// Cancel SOS
router.post('/cancel', protect, adminOnly, cancelSos);

// Get Alert By ID / AlertCode
router.get('/:id', protect, adminOnly, getAlertById);

// Update Alert Status (Dispatch / Resolve)
router.put('/:id/status', protect, adminOnly, updateAlertStatus);

export default router;
