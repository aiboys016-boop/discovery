import fs from 'fs';
import PartnerListing from '../../models/PartnerListing.js';
import Booking from '../../models/Booking.js';
import PartnerDocument from '../../models/PartnerDocument.js';
import cloudinary from '../../config/cloudinary.js';
import { resolvePartnerForUser } from './partnerHelpers.js';

/**
 * Partner Compliance Documents
 * GET /api/partners/me/documents
 */
export const getPartnerDocuments = async (req, res) => {
  try {
    const partner = await resolvePartnerForUser(req.user);
    if (!partner) return res.status(404).json({ success: false, message: 'Partner profile not found.' });

    const documents = await PartnerDocument.find({ partner: partner._id }).sort({ createdAt: -1 });
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringCount = documents.filter(d => d.expiryDate && d.status === 'VERIFIED' && new Date(d.expiryDate) <= thirtyDays).length;

    res.status(200).json({ success: true, count: documents.length, expiringCount, data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const uploadPartnerDocument = async (req, res) => {
  try {
    const partner = await resolvePartnerForUser(req.user);
    if (!partner) return res.status(404).json({ success: false, message: 'Partner profile not found.' });
    if (!req.files || req.files.length === 0) return res.status(400).json({ success: false, message: 'No document file uploaded.' });

    const { documentType, documentName, expiryDate, notes } = req.body;
    if (!documentType) return res.status(400).json({ success: false, message: 'documentType is required.' });

    const file = req.files[0];
    let fileUrl = null, publicId = null;

    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        const result = await cloudinary.uploader.upload(file.path, { folder: `discovery-uttarakhand/partner-docs/${partner._id}`, resource_type: 'auto', access_mode: 'authenticated' });
        fileUrl = result.secure_url; publicId = result.public_id;
        try { fs.unlinkSync(file.path); } catch (_) {}
      } catch (cErr) { console.warn('[Cloudinary] Doc upload failed:', cErr.message); }
    }
    if (!fileUrl) { fileUrl = `${req.protocol}://${req.get('host')}/uploads/${file.filename}`; publicId = file.filename; }

    const doc = await PartnerDocument.create({
      partner: partner._id, ownerUser: req.user._id, documentType,
      documentName: documentName || file.originalname, fileName: file.originalname,
      fileUrl, publicId, mimeType: file.mimetype, fileSizeBytes: file.size,
      status: 'PENDING', expiryDate: expiryDate ? new Date(expiryDate) : null, notes: notes || null, version: 1
    });

    res.status(201).json({ success: true, data: doc, message: 'Document uploaded. Pending admin verification.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePartnerDocument = async (req, res) => {
  try {
    const doc = await PartnerDocument.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });
    const isOwner = req.user.role === 'admin' || doc.ownerUser.equals(req.user._id);
    if (!isOwner) return res.status(403).json({ success: false, message: 'Access denied.' });
    if (!['PENDING', 'REJECTED'].includes(doc.status) && req.user.role !== 'admin') return res.status(400).json({ success: false, message: 'Only PENDING or REJECTED documents can be deleted.' });

    if (doc.publicId && process.env.CLOUDINARY_CLOUD_NAME) { try { await cloudinary.uploader.destroy(doc.publicId); } catch (_) {} }
    await PartnerDocument.findByIdAndDelete(doc._id);
    res.status(200).json({ success: true, message: 'Document removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Action Notifications & Alerts
 * GET /api/partners/me/action-items
 */
export const getPartnerActionItems = async (req, res) => {
  try {
    const partner = await resolvePartnerForUser(req.user);
    if (!partner) return res.status(404).json({ success: false, message: 'Partner profile not found.' });

    const actions = [];

    if (['NOT_STARTED', 'DRAFT'].includes(partner.verificationStatus))
      actions.push({ type: 'verification', priority: 'high', title: 'Complete business verification', description: 'Submit your details for admin verification.', action: 'verification' });
    if (partner.verificationStatus === 'REJECTED')
      actions.push({ type: 'verification', priority: 'critical', title: 'Verification rejected', description: partner.verificationNotes || 'Please update details and resubmit.', action: 'verification' });

    const listings = await PartnerListing.find({ partner: partner._id });
    const rejected = listings.filter(l => l.status === 'REJECTED');
    const drafts = listings.filter(l => l.status === 'DRAFT');
    if (rejected.length > 0) actions.push({ type: 'listing', priority: 'high', title: `${rejected.length} listing(s) rejected`, description: 'Review admin feedback and resubmit.', action: 'listings', count: rejected.length });
    if (drafts.length > 0) actions.push({ type: 'listing', priority: 'medium', title: `${drafts.length} draft(s) pending submission`, description: 'Complete and submit your drafts.', action: 'listings', count: drafts.length });

    const listingIds = listings.map(l => l._id);
    const pendingBookings = await Booking.countDocuments({ partnerListing: { $in: listingIds }, status: { $in: ['PENDING', 'pending'] } });
    if (pendingBookings > 0) actions.push({ type: 'booking', priority: 'high', title: `${pendingBookings} booking(s) require action`, description: 'Confirm or respond to pending bookings.', action: 'bookings', count: pendingBookings });

    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringDocs = await PartnerDocument.countDocuments({ partner: partner._id, status: 'VERIFIED', expiryDate: { $lte: thirtyDays, $gte: now } });
    if (expiringDocs > 0) actions.push({ type: 'document', priority: 'high', title: `${expiringDocs} document(s) expiring soon`, description: 'Upload updated docs before expiry.', action: 'documents', count: expiringDocs });

    const existingTypes = await PartnerDocument.distinct('documentType', { partner: partner._id, status: { $in: ['PENDING', 'VERIFIED'] } });
    const missing = ['identity_proof', 'business_registration'].filter(d => !existingTypes.includes(d));
    if (missing.length > 0) actions.push({ type: 'document', priority: 'medium', title: `${missing.length} required doc(s) missing`, description: `Upload: ${missing.join(', ').replace(/_/g, ' ')}`, action: 'documents', count: missing.length });

    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    actions.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));

    res.status(200).json({ success: true, count: actions.length, data: actions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
