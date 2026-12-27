import express from 'express';
import { 
  getAdminStats, 
  getAllBookings, 
  updateBookingStatus,
  deleteBooking,
  getAllUsers,
  updateUserRole,
  deleteUser
} from '../controllers/adminController.js';
import { getAllReviewsAdmin, updateReviewStatusAdmin, deleteReviewAdmin } from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

import {
  getAllPartners,
  approvePartnerProfile,
  deletePartner,
  getPendingListings,
  getListingForAdmin,
  verifyListing,
  activateListing,
  rejectListing,
  suspendListing,
  revokeListing,
  getVerificationLogs
} from '../controllers/adminVerificationController.js';

// Guard the whole admin router, including routes added in the future.
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/bookings', getAllBookings);
router.patch('/bookings/:id/status', updateBookingStatus);
router.delete('/bookings/:id', deleteBooking);

// Users
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);


// Reviews
router.get('/reviews', getAllReviewsAdmin);
router.patch('/reviews/:id/status', updateReviewStatusAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);

// Partner Marketplace Verification
router.get('/partners', getAllPartners);
router.post('/partners/:id/approve', approvePartnerProfile);
router.delete('/partners/:id', deletePartner);
router.get('/listings/pending', getPendingListings);
router.get('/listings/:id', getListingForAdmin);
router.post('/listings/:id/verify', verifyListing);
router.post('/listings/:id/activate', activateListing);
router.post('/listings/:id/reject', rejectListing);
router.post('/listings/:id/suspend', suspendListing);
router.post('/listings/:id/revoke', revokeListing);
router.get('/verification-logs', getVerificationLogs);

export default router;
