import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Rental from '../models/Rental.js';
import Stay from '../models/Stay.js';
import Guide from '../models/Guide.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Spiritual from '../models/Spiritual.js';
import Culture from '../models/Culture.js';
import Activity from '../models/Activity.js';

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
    res.json({ success: true, data: updatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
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

