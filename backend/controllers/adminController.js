import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Rental from '../models/Rental.js';
import Stay from '../models/Stay.js';
import Guide from '../models/Guide.js';
import PartnerListing from '../models/PartnerListing.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Spiritual from '../models/Spiritual.js';
import Culture from '../models/Culture.js';
import Activity from '../models/Activity.js';
import { generateCheckInOtp, getOtpExpiration } from '../services/escrowService.js';

export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDestinations,
      totalRentals,
      totalStays,
      totalGuides,
      totalSpiritual,
      totalCulture,
      totalActivities,
      bookingsByStatus,
      reviewsByStatus
    ] = await Promise.all([
      User.countDocuments({}),
      Destination.countDocuments({}),
      Rental.countDocuments({}),
      Stay.countDocuments({}),
      Guide.countDocuments({}),
      Spiritual.countDocuments({}),
      Culture.countDocuments({}),
      Activity.countDocuments({}),
      Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Review.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: totalUsers,
        destinations: totalDestinations,
        rentals: totalRentals,
        stays: totalStays,
        guides: totalGuides,
        spiritual: totalSpiritual,
        culture: totalCulture,
        activities: totalActivities,
        bookingsByStatus: bookingsByStatus.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
        reviewsByStatus: reviewsByStatus.reduce((acc, curr) => ({ ...acc, [curr._id]: curr.count }), {}),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({}).populate('user', 'name email').populate('item');
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    
    booking.status = req.body.status || booking.status;
    booking.paymentStatus = req.body.paymentStatus || booking.paymentStatus;
    
    const updatedBooking = await booking.save();
    await updatedBooking.populate('user', 'name email');
    res.json({ success: true, data: updatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const LISTING_RESOLVERS = {
  stay: { model: Stay, refField: 'stay', defaultUnit: 'night', defaultRate: (d) => d.pricePerNight || 0, titleOf: (d) => d.name },
  rental: { model: Rental, refField: 'rental', defaultUnit: 'day', defaultRate: (d) => d.vehicles?.[0]?.pricePerDay || d.pricePerDay || 0, titleOf: (d) => d.name },
  guide: { model: Guide, refField: 'guide', defaultUnit: 'person', defaultRate: (d) => d.dailyRate || d.pricePerDay || 1500, titleOf: (d) => d.name }
};

/**
 * Resolve optional catalog/partner listing target into Booking refs and snapshots.
 */
async function resolveAdminBookingTarget({ requestedType, itemId, title, category, district, location }) {
  if (!itemId) {
    // Use 'transport' when no DB doc is linked so Booking.pre('validate') skips FK checks cleanly.
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return { errorStatus: 400, errorMessage: 'Listing selection or custom title is required' };
    return {
      dbType: 'transport',
      bookingType: requestedType === 'custom' ? 'stay' : requestedType,
      refs: {},
      baseRate: 0,
      listingSnapshot: {
        title: cleanTitle,
        category: category || requestedType,
        district: district || 'Uttarakhand',
        listingType: requestedType,
        location: location || district || 'Uttarakhand'
      }
    };
  }

  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    return { errorStatus: 400, errorMessage: 'Invalid listing ID' };
  }

  const spec = LISTING_RESOLVERS[requestedType];
  if (spec) {
    const doc = await spec.model.findById(itemId).lean();
    if (doc) {
      return {
        dbType: requestedType,
        bookingType: requestedType,
        refs: { [spec.refField]: doc._id, item: doc._id },
        baseRate: spec.defaultRate(doc),
        listingSnapshot: {
          title: spec.titleOf(doc) || title || 'Verified Listing',
          category: doc.category || doc.type || requestedType,
          district: doc.district || district || 'Uttarakhand',
          listingType: requestedType,
          location: doc.city ? `${doc.city}, ${doc.district || 'Uttarakhand'}` : (doc.address || doc.district || location || 'Uttarakhand')
        }
      };
    }
  }

  const partnerDoc = await PartnerListing.findById(itemId).lean();
  if (!partnerDoc) {
    return { errorStatus: 404, errorMessage: 'Selected listing not found' };
  }

  return {
    dbType: 'partner_listing',
    bookingType: requestedType,
    refs: { partnerListing: partnerDoc._id, item: partnerDoc._id },
    baseRate: partnerDoc.pricing?.amount || partnerDoc.pricing?.basePrice || 0,
    listingSnapshot: {
      title: partnerDoc.title,
      category: partnerDoc.category || requestedType,
      district: partnerDoc.district || district || 'Uttarakhand',
      listingType: partnerDoc.listingType || requestedType,
      location: partnerDoc.city ? `${partnerDoc.city}, ${partnerDoc.district || 'Uttarakhand'}` : (partnerDoc.address || partnerDoc.district || 'Uttarakhand')
    }
  };
}

export const createAdminBooking = async (req, res) => {
  try {
    const {
      type = 'stay', itemId, title, category, district, location,
      startDate, endDate, guests = 1, guestName, guestEmail, guestPhone,
      userId, amount, unit, status = 'confirmed', paymentStatus = 'paid', notes
    } = req.body;

    const requestedType = String(type || 'stay').toLowerCase();
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    if (Number.isNaN(sDate.getTime()) || Number.isNaN(eDate.getTime()) || eDate <= sDate) {
      return res.status(400).json({ success: false, message: 'Valid startDate and endDate (endDate after startDate) are required' });
    }

    const resolved = await resolveAdminBookingTarget({ requestedType, itemId, title, category, district, location });
    if (resolved.errorStatus) {
      return res.status(resolved.errorStatus).json({ success: false, message: resolved.errorMessage });
    }

    let ownerUserId = null;
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      ownerUserId = userId;
    } else if (guestEmail && String(guestEmail).trim()) {
      const matchedUser = await User.findOne({ email: String(guestEmail).trim().toLowerCase() }).select('_id');
      if (matchedUser) ownerUserId = matchedUser._id;
    }
    ownerUserId = ownerUserId || req.user.id || req.user._id;

    const numGuests = Math.max(1, Number(guests) || 1);
    const diffDays = Math.max(1, Math.ceil((eDate - sDate) / (1000 * 60 * 60 * 24)));
    const parsedAmount = amount !== undefined && amount !== null && amount !== '' ? Number(amount) : resolved.baseRate * diffDays;
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      return res.status(400).json({ success: false, message: 'Booking amount must be a non-negative number' });
    }

    const validUnits = ['night', 'day', 'person', 'trip', 'custom'];
    const defaultUnit = LISTING_RESOLVERS[requestedType]?.defaultUnit || 'custom';
    const resolvedUnit = validUnits.includes(unit) ? unit : defaultUnit;

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const bookingReference = `DU-${dateStr}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = await Booking.create({
      user: ownerUserId,
      type: resolved.dbType,
      bookingType: resolved.bookingType,
      ...resolved.refs,
      bookingReference,
      startDate: sDate,
      endDate: eDate,
      reservation: { checkIn: sDate, checkOut: eDate, startDate: sDate, endDate: eDate },
      guests: numGuests,
      traveler: {
        name: String(guestName || '').trim() || undefined,
        email: String(guestEmail || '').trim().toLowerCase() || undefined,
        phone: String(guestPhone || '').trim() || undefined,
        guests: numGuests
      },
      amount: parsedAmount,
      totalAmount: parsedAmount,
      currency: 'INR',
      pricingSnapshot: {
        amount: parsedAmount,
        unit: resolvedUnit,
        currency: 'INR',
        quantity: 1,
        subtotal: parsedAmount,
        total: parsedAmount,
        provenance: 'VERIFIED'
      },
      listingSnapshot: resolved.listingSnapshot,
      status: String(status || 'confirmed').toUpperCase(),
      paymentStatus: ['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus) ? paymentStatus : 'paid',
      escrowStatus: 'HELD_IN_ESCROW',
      checkInOtp: generateCheckInOtp(),
      checkInOtpExpiresAt: getOtpExpiration(sDate),
      notes: notes ? String(notes).trim() : undefined
    });

    await booking.populate('user', 'name email');
    return res.status(201).json({ success: true, data: booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to create booking' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const ALLOWED_USER_ROLES = new Set([
  'user',
  'citizen',
  'tourist',
  'trekker',
  'local',
  'partner',
  'owner',
  'guide',
  'admin',
]);

export const updateUserRole = async (req, res) => {
  try {
    const role = String(req.body?.role || '').trim().toLowerCase();
    if (!ALLOWED_USER_ROLES.has(role)) {
      return res.status(400).json({ success: false, message: `Invalid role: ${role || '(empty)'}` });
    }
    if (String(req.user?._id || req.user?.id || '') === String(req.params.id) && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Admins cannot demote themselves' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (String(req.user?._id || req.user?.id || '') === String(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Admins cannot delete their own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

