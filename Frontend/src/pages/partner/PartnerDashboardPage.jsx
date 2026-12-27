import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  getMyPartnerProfile, 
  updateMyPartnerProfile,
  getMyListings, 
  createListingDraft, 
  updateListing, 
  deletePartnerListing,
  submitListingForVerification,
  getPartnerBookings, 
  updatePartnerBookingStatus, 
  getPartnerAvailability, 
  updatePartnerAvailability, 
  updateListingPricing, 
  getPartnerEarnings, 
  getPartnerExpenses, 
  createPartnerExpense, 
  deletePartnerExpense, 
  getPartnerAnalytics, 
  getPartnerReviews, 
  replyToPartnerReview,
  getPartnerSettlements,
  getPartnerDocuments,
  uploadPartnerDocument,
  deletePartnerDocumentApi,
  getPartnerActionItems
} from '../../api/partnerApi';
import PartnerSidebar from '../../components/partner/PartnerSidebar';
import PartnerHeader from '../../components/partner/PartnerHeader';
import PartnerOverview from '../../components/partner/tabs/PartnerOverview';
import ListingsTab from '../../components/partner/tabs/ListingsTab';
import ListingFormTab from '../../components/partner/tabs/ListingFormTab';
import BookingsTab from '../../components/partner/tabs/BookingsTab';
import AvailabilityTab from '../../components/partner/tabs/AvailabilityTab';
import PricingTab from '../../components/partner/tabs/PricingTab';
import EarningsTab from '../../components/partner/tabs/EarningsTab';
import ExpensesTab from '../../components/partner/tabs/ExpensesTab';
import AnalyticsTab from '../../components/partner/tabs/AnalyticsTab';
import ReviewsTab from '../../components/partner/tabs/ReviewsTab';
import ProfileTab from '../../components/partner/tabs/ProfileTab';
import SettlementsTab from '../../components/partner/tabs/SettlementsTab';
import DocumentsTab from '../../components/partner/tabs/DocumentsTab';
import VerificationTab from '../../components/partner/tabs/VerificationTab';
import NotificationsTab from '../../components/partner/tabs/NotificationsTab';
import SupportTab from '../../components/partner/tabs/SupportTab';
import SettingsTab from '../../components/partner/tabs/SettingsTab';
import CustomerPreviewModal from '../../components/partner/CustomerPreviewModal';
import { Loader2, AlertCircle, Building2, ArrowRight } from 'lucide-react';

const validTabs = [
  'overview', 'listings', 'services', 'add-listing', 'bookings',
  'availability', 'pricing', 'earnings', 'settlements', 'expenses',
  'analytics', 'reviews', 'verification', 'documents', 'profile', 'business',
  'notifications', 'support', 'settings'
];

const PartnerDashboardPage = () => {
  const { tab } = useParams();
  const navigate = useNavigate();

  // Normalize canonical tab aliases
  let rawTab = (tab && validTabs.includes(tab)) ? tab : 'overview';
  if (rawTab === 'services') rawTab = 'listings';
  if (rawTab === 'business') rawTab = 'profile';
  const activeTab = rawTab;

  const handleTabChange = (newTab) => {
    if (newTab === 'add-listing') {
      setEditingListing(null);
    }
    navigate(`/partner/${newTab}`);
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Core Data States
  const [partnerProfile, setPartnerProfile] = useState(null);
  const isRentalPartner = partnerProfile?.partnerType === 'VehicleRental';
  const [listings, setListings] = useState([]);
  const [listingsAvailable, setListingsAvailable] = useState(false);
  const [auxStatus, setAuxStatus] = useState({});
  const loadVersion = useRef(0);
  const [bookings, setBookings] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [settlementSummary, setSettlementSummary] = useState({});
  const [documents, setDocuments] = useState([]);
  const [expiringDocsCount, setExpiringDocsCount] = useState(0);
  const [actionItems, setActionItems] = useState([]);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Form State for Editing Listing
  const [editingListing, setEditingListing] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customer Marketplace Preview Modal State
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewService, setPreviewService] = useState(null);

  const handleOpenPreview = (service = null) => {
    setPreviewService(service);
    setPreviewModalOpen(true);
  };

  // Load the essentials first; slower sections populate independently.
  const loadPartnerData = useCallback(async (isSilent = false) => {
    const version = ++loadVersion.current;
    const current = () => loadVersion.current === version;
    if (!isSilent) setIsLoading(true); else setIsRefreshing(true);
    setError(null);
    const tasks = [
      ['bookings', getPartnerBookings, r => setBookings(r.bookings || r.data || [])],
      ['earnings', getPartnerEarnings, r => setEarnings(r.earnings || r.data)],
      ['expenses', getPartnerExpenses, r => setExpenses(r.expenses || r.data || [])],
      ['analytics', getPartnerAnalytics, r => setAnalytics(r.analytics || r.data)],
      ['reviews', getPartnerReviews, r => setReviews(r.reviews || r.data || [])],
      ['settlements', getPartnerSettlements, r => { setSettlements(r.settlements || r.data || []); setSettlementSummary(r.summary || {}); }],
      ['documents', getPartnerDocuments, r => { setDocuments(r.documents || r.data || []); setExpiringDocsCount(r.expiringIn30Days || 0); }],
      ['notifications', getPartnerActionItems, r => setActionItems(r.actionItems || r.data || [])]
    ];
    setAuxStatus(Object.fromEntries(tasks.map(([name]) => [name, 'loading'])));
    tasks.forEach(([name, fetcher, apply]) => {
      Promise.resolve().then(fetcher).then(response => {
        if (!current()) return;
        if (response?.success) apply(response);
        setAuxStatus(previous => ({ ...previous, [name]: response?.success ? 'ready' : 'error' }));
      }).catch(() => { if (current()) setAuxStatus(previous => ({ ...previous, [name]: 'error' })); });
    });
    try {
      const [profileRes, listingsRes] = await Promise.all([getMyPartnerProfile(), getMyListings()]);
      if (!current()) return;
      if (!profileRes?.success && ![401, 404].includes(profileRes?.status)) {
        setError(profileRes?.message || 'Unable to load partner data. Please try again.');
        return;
      }
      if (profileRes?.status === 401) { setError('AUTH_REQUIRED'); return; }
      if (profileRes?.success) setPartnerProfile(profileRes.partner || profileRes.data);
      else if (profileRes?.status === 404) setPartnerProfile(null);
      const listingData = listingsRes?.listings || listingsRes?.data;
      setListingsAvailable(Boolean(listingsRes?.success && Array.isArray(listingData)));
      if (listingsRes?.success && Array.isArray(listingData)) setListings(listingData);
    } catch (err) {
      if (current()) { setListingsAvailable(false); setError('Unable to load partner business data. Please check your connection.'); }
    } finally {
      if (current()) { setIsLoading(false); setIsRefreshing(false); }
    }
  }, []);

  useEffect(() => {
    loadPartnerData();
    return () => { loadVersion.current += 1; };
  }, [loadPartnerData]);

  // Handler: Save Listing (Create Draft or Update)
  const handleSaveListing = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingListing?._id) {
        const res = await updateListing(editingListing._id, payload);
        if (res.success) {
          if (payload.submitForVerification) {
            const submitted = await submitListingForVerification(editingListing._id);
            if (!submitted?.success) { alert(submitted?.message || 'Changes saved, but submission failed. Please try submitting again.'); await loadPartnerData(true); return; }
          }
          await loadPartnerData(true);
          setEditingListing(null);
          handleTabChange('listings');
        } else {
          alert(res.message || 'Failed to update service.');
        }
      } else {
        const res = await createListingDraft(payload);
        if (res.success) {
          const created = res.listing || res.data;
          const newId = created?._id;
          if (payload.submitForVerification && created?.status !== 'PENDING_VERIFICATION') {
            if (!newId) { alert('Draft saved, but submission could not be confirmed. Check your listings.'); await loadPartnerData(true); return; }
            const submitted = await submitListingForVerification(newId);
            if (!submitted?.success) { alert(submitted?.message || 'Draft saved, but submission failed. Please try submitting again.'); await loadPartnerData(true); return; }
          }
          await loadPartnerData(true);
          setEditingListing(null);
          handleTabChange('listings');
        } else {
          alert(res.message || 'Failed to create service.');
        }
      }
    } catch (err) {
      console.error('Error saving service:', err);
      alert('An error occurred while saving the service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Delete or Archive Listing
  const handleDeleteListing = async (id, title) => {
    if (!window.confirm(`Are you sure you want to remove "${title}"? If it has past bookings, it will be safely archived.`)) {
      return;
    }
    try {
      const res = await deletePartnerListing(id);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to delete service.');
      }
    } catch (err) {
      console.error('Delete service error:', err);
      alert('Failed to delete service.');
    }
  };

  // Handler: Submit Listing to Platform Admin for Verification
  const handleSubmitVerification = async (id) => {
    try {
      const res = await submitListingForVerification(id);
      if (res.success) {
        await loadPartnerData(true);
        alert('Service submitted to Discovery Uttarakhand Admin for verification.');
      } else {
        alert(res.message || 'Failed to submit for verification.');
      }
    } catch (err) {
      console.error('Submit verification error:', err);
    }
  };

  // Handler: Update Availability
  const handleUpdateAvailability = async (id, data) => {
    setIsSubmitting(true);
    try {
      const res = await updatePartnerAvailability(id, data);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to update availability.');
      }
    } catch (err) {
      console.error('Update availability error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Update Pricing
  const handleUpdatePricing = async (id, pricingData) => {
    setIsSubmitting(true);
    try {
      const res = await updateListingPricing(id, pricingData);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to update pricing.');
      }
    } catch (err) {
      console.error('Update pricing error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Update Booking Status
  const handleUpdateBookingStatus = async (id, status, notes) => {
    setIsSubmitting(true);
    try {
      const res = await updatePartnerBookingStatus(id, status, notes);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to update booking status.');
      }
    } catch (err) {
      console.error('Update booking status error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Expenses
  const handleCreateExpense = async (payload) => {
    setIsSubmitting(true);
    try {
      const res = await createPartnerExpense(payload);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to record expense.');
      }
    } catch (err) {
      console.error('Create expense error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      const res = await deletePartnerExpense(id);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to delete expense.');
      }
    } catch (err) {
      console.error('Delete expense error:', err);
    }
  };

  // Handler: Reply to Review
  const handleReplyReview = async (reviewId, replyText) => {
    setIsSubmitting(true);
    try {
      const res = await replyToPartnerReview(reviewId, replyText);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to submit reply.');
      }
    } catch (err) {
      console.error('Reply review error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Update Business Profile
  const handleUpdateProfile = async (formData) => {
    setIsSubmitting(true);
    try {
      const res = await updateMyPartnerProfile(formData);
      if (res.success) {
        await loadPartnerData(true);
        return true;
      } else {
        alert(res.message || 'Failed to update profile.');
        return false;
      }
    } catch (err) {
      console.error('Update profile error:', err);
      alert('Failed to update business profile.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: Upload and Delete Documents
  const handleUploadDocument = async (formData) => {
    setIsUploadingDoc(true);
    try {
      const res = await uploadPartnerDocument(formData);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to upload document.');
      }
    } catch (err) {
      console.error('Upload document error:', err);
      alert('Failed to upload document.');
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleDeleteDocument = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      const res = await deletePartnerDocumentApi(id);
      if (res.success) {
        await loadPartnerData(true);
      } else {
        alert(res.message || 'Failed to delete document.');
      }
    } catch (err) {
      console.error('Delete document error:', err);
    }
  };

  const sectionStatus = ['availability', 'pricing'].includes(activeTab) ? (listingsAvailable ? 'ready' : 'error') : activeTab === 'earnings' || activeTab === 'settlements' ? ([auxStatus.earnings, auxStatus.settlements].includes('error') ? 'error' : [auxStatus.earnings, auxStatus.settlements].every(status => status === 'ready') ? 'ready' : 'loading') : auxStatus[activeTab];
  const sectionReady = !sectionStatus || sectionStatus === 'ready';

  // Tab Title Map
  const tabTitles = {
    overview: 'Partner Business Hub',
    listings: 'My Services & Fleet',
    'add-listing': editingListing ? 'Edit Service' : 'Add New Service',
    bookings: 'Reservations & Bookings',
    availability: 'Availability Calendar',
    pricing: 'Pricing Matrix & Tariffs',
    earnings: 'Earnings & Direct Payouts',
    settlements: 'Escrow Settlements & Ledger',
    expenses: 'Expenses & Profit / Loss',
    analytics: 'Performance Analytics',
    reviews: 'Guest Ratings & Reviews',
    verification: 'Business Verification Status',
    documents: 'Compliance Documents',
    profile: 'My Business Profile',
    notifications: 'Action Notifications',
    support: 'Partner Help Center',
    settings: 'Settings & Preferences'
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex flex-col items-center justify-center">
        <Loader2 size={36} className="animate-spin text-emerald-800 mb-3" />
        <p className="text-xs font-bold text-stone-700 tracking-wider uppercase">
          Loading Discovery Partner Hub...
        </p>
      </div>
    );
  }

  if (error === 'AUTH_REQUIRED') {
    return (
      <div className="min-h-screen bg-[#fdfbf7] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 shadow-xl p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-[#0f3d2e] mb-5 shadow-xs">
            <Building2 size={28} />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 mb-3">
            Partner Business Hub
          </span>
          <h2 className="text-xl font-black text-stone-900 tracking-tight mb-2">
            Partner Sign-In Required
          </h2>
          <p className="text-xs text-stone-600 leading-relaxed mb-6">
            Sign in with your partner business account to manage your listings, tariffs, guest reservations, and payouts.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/partner/login')}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[#0f3d2e] hover:bg-emerald-900 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <span>Sign In to Partner Portal</span>
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => navigate('/partner/onboarding')}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-stone-700 bg-stone-100 hover:bg-stone-200 transition-all"
            >
              Register New Partner Business
            </button>
          </div>
          <div className="mt-6 pt-4 border-t border-stone-100">
            <button
              onClick={() => navigate('/')}
              className="text-xs text-stone-500 hover:text-stone-800 transition"
            >
              ← Back to Discovery Uttarakhand
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex font-sans selection:bg-emerald-500 selection:text-white">
      {/* Sidebar Navigation */}
      <PartnerSidebar
        activeTab={activeTab === 'add-listing' && editingListing ? 'listings' : activeTab}
        setActiveTab={handleTabChange}
        partnerProfile={partnerProfile}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Top Header with Dual CTAs: View Public Profile + Add Service */}
        <PartnerHeader
          title={activeTab === 'listings' ? 'My listings' : activeTab === 'add-listing' ? (editingListing ? 'Edit listing' : 'Add a listing') : tabTitles[activeTab] || 'Partner Hub'}
          partnerProfile={partnerProfile}
          onMenuClick={() => setSidebarOpen(true)}
          onAddListingClick={() => {
            setEditingListing(null);
            handleTabChange('add-listing');
          }}
          onViewPublicProfile={() => handleOpenPreview(null)}
          onRefresh={() => loadPartnerData(true)}
          isRefreshing={isRefreshing}
          unreadNotificationsCount={actionItems.length}
          onOpenNotifications={() => handleTabChange('notifications')}
        />

        {/* Tab Content Container */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-8">
          {partnerProfile?.status === 'PENDING_APPROVAL' && <div role="status" className="mb-6 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm"><strong>Partner profile pending review.</strong> You can prepare listings, but your profile must be approved and each listing reviewed separately before publication. Document uploads are currently unavailable.</div>}
          {/* Welcome / Onboarding Banner if partner has not registered a profile yet */}
          {!partnerProfile && (
            <div className="mb-6 p-6 rounded-3xl bg-gradient-to-r from-emerald-950 via-[#0f3d2e] to-stone-900 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 mb-2">
                  Partner Registration Required
                </span>
                <h3 className="text-base font-black tracking-tight">Complete Your Partner Onboarding</h3>
                <p className="text-xs text-emerald-100/80 mt-1 max-w-xl">
                  Submit your business profile for review. Listings require separate approval; booking availability depends on the service.
                </p>
              </div>
              <button
                onClick={() => navigate('/partner/onboarding')}
                className="px-5 py-2.5 rounded-xl bg-white text-[#0f3d2e] font-bold text-xs uppercase tracking-wider hover:bg-emerald-50 transition shadow-sm shrink-0 whitespace-nowrap flex items-center gap-2"
              >
                <span>Register Business</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Overview (Home Command Center) */}
          {activeTab === 'overview' && <PartnerOverview partnerProfile={partnerProfile} listings={listings} listingsAvailable={listingsAvailable} onNavigateTab={handleTabChange} />}

          {/* TAB 2: My Services */}
          {activeTab === 'listings' && (
            <ListingsTab
              isRentalPartner={isRentalPartner}
              listingsAvailable={listingsAvailable}
              onRetry={() => loadPartnerData(true)}
              listings={listings}
              onAddListing={() => {
                setEditingListing(null);
                handleTabChange('add-listing');
              }}
              onEditListing={(item) => {
                setEditingListing(item);
                handleTabChange('add-listing');
              }}
              onPreviewService={(item) => handleOpenPreview(item)}
              onManagePricing={() => handleTabChange('pricing')}
              onManageAvailability={() => handleTabChange('availability')}
              onDeleteListing={handleDeleteListing}
              onSubmitVerification={handleSubmitVerification}
              isDeleting={isSubmitting}
            />
          )}

          {/* TAB 3: Add / Edit Service Form */}
          {activeTab === 'add-listing' && (
            <ListingFormTab
              isRentalPartner={isRentalPartner}
              initialData={editingListing}
              onSave={handleSaveListing}
              onCancel={() => {
                setEditingListing(null);
                handleTabChange('listings');
              }}
              isSubmitting={isSubmitting}
            />
          )}

          {sectionStatus === 'loading' && <div role="status" className="rounded-2xl bg-white border border-stone-200 p-6 text-sm text-stone-600">Loading this section…</div>}
          {sectionStatus === 'error' && <div role="alert" className="rounded-2xl bg-white border border-stone-200 p-6 text-sm text-stone-700"><p>We couldn't load this section.</p><button type="button" onClick={() => loadPartnerData(true)} className="mt-3 min-h-11 px-4 rounded-xl bg-[#0f3d2e] text-white font-bold">Try again</button></div>}

          {/* TAB 4: Bookings */}
          {activeTab === 'bookings' && sectionReady && (
            <BookingsTab
              bookings={bookings}
              onUpdateStatus={handleUpdateBookingStatus}
              isUpdating={isSubmitting}
            />
          )}

          {/* TAB 5: Availability */}
          {activeTab === 'availability' && sectionReady && (
            <AvailabilityTab
              listings={listings}
              onUpdateAvailability={handleUpdateAvailability}
              isUpdating={isSubmitting}
            />
          )}

          {/* TAB 6: Pricing */}
          {activeTab === 'pricing' && sectionReady && (
            <PricingTab
              listings={listings}
              onUpdatePricing={handleUpdatePricing}
              isUpdating={isSubmitting}
            />
          )}

          {/* TAB 7: Earnings & Settlements */}
          {activeTab === 'earnings' && sectionReady && (
            <EarningsTab 
              earningsData={earnings} 
              settlements={settlements}
              settlementSummary={settlementSummary}
            />
          )}

          {activeTab === 'settlements' && sectionReady && (
            <EarningsTab
              earningsData={earnings}
              settlements={settlements}
              summary={settlementSummary}
            />
          )}

          {/* TAB 8: Expenses & P&L */}
          {activeTab === 'expenses' && sectionReady && (
            <ExpensesTab
              expenses={expenses}
              listings={listings}
              grossRevenue={earnings?.grossRevenue || 0}
              onCreateExpense={handleCreateExpense}
              onDeleteExpense={handleDeleteExpense}
              isSubmitting={isSubmitting}
            />
          )}

          {/* TAB 9: Analytics */}
          {activeTab === 'analytics' && sectionReady && (
            <AnalyticsTab analyticsData={analytics} />
          )}

          {/* TAB 10: Reviews */}
          {activeTab === 'reviews' && sectionReady && (
            <ReviewsTab
              reviews={reviews}
              onReplyReview={handleReplyReview}
              isReplying={isSubmitting}
            />
          )}

          {/* TAB 11: Verification */}
          {activeTab === 'verification' && (
            <VerificationTab
              partnerProfile={partnerProfile}
              onNavigateTab={handleTabChange}
            />
          )}

          {/* TAB 12: Documents */}
          {activeTab === 'documents' && sectionReady && (
            <DocumentsTab
              documents={documents}
              expiringCount={expiringDocsCount}
              onUpload={handleUploadDocument}
              onDelete={handleDeleteDocument}
              isUploading={isUploadingDoc}
            />
          )}

          {/* TAB 13: My Business Profile */}
          {activeTab === 'profile' && (
            <ProfileTab
              partnerProfile={partnerProfile}
              onUpdateProfile={handleUpdateProfile}
              isUpdating={isSubmitting}
            />
          )}

          {/* TAB 14: Action Notifications */}
          {activeTab === 'notifications' && sectionReady && (
            <NotificationsTab
              actionItems={actionItems}
              bookings={bookings}
              onNavigateTab={handleTabChange}
            />
          )}

          {/* TAB 15: Support & Help */}
          {activeTab === 'support' && (
            <SupportTab />
          )}

          {/* TAB 16: Settings */}
          {activeTab === 'settings' && (
            <SettingsTab
              partnerProfile={partnerProfile}
              onUpdateProfile={handleUpdateProfile}
            />
          )}
        </main>

        {/* Mobile Bottom Navigation Bar (< 1024px) */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 lg:hidden px-3 py-1.5 flex items-center justify-around shadow-lg">
          <button
            onClick={() => handleTabChange('overview')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'overview' ? 'text-emerald-800 font-bold' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span className="text-lg">🏠</span>
            <span className="text-[10px]">Home</span>
          </button>

          <button
            onClick={() => handleTabChange('listings')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'listings' || activeTab === 'add-listing' ? 'text-emerald-800 font-bold' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span className="text-lg">📦</span>
            <span className="text-[10px]">Listings</span>
          </button>

          <button
            onClick={() => handleTabChange('bookings')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'bookings' ? 'text-emerald-800 font-bold' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span className="text-lg">📅</span>
            <span className="text-[10px]">Bookings</span>
          </button>

          <button
            onClick={() => handleTabChange('earnings')}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'earnings' || activeTab === 'settlements' ? 'text-emerald-800 font-bold' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span className="text-lg">💰</span>
            <span className="text-[10px]">Earnings</span>
          </button>

          <button
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
          >
            <span className="text-lg">⋯</span>
            <span className="text-[10px]">More</span>
          </button>
        </nav>
      </div>

      {/* Customer Marketplace Preview Modal */}
      <CustomerPreviewModal
        isOpen={previewModalOpen}
        onClose={() => {
          setPreviewModalOpen(false);
          setPreviewService(null);
        }}
        service={previewService}
        partnerProfile={partnerProfile}
      />
    </div>
  );
};

export default PartnerDashboardPage;
