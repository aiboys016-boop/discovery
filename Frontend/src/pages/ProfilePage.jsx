import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useMapStore } from '../store/mapStore';
import { updateProfile, uploadImage, getSavedItems, deleteExploreLater } from '../api/userApi';
import { getMyBookings } from '../api/bookingApi';
import { getMyReviews } from '../api/reviewApi';
import { getTrips } from '../api/tripApi';
import {
  User,
  Calendar,
  Heart,
  MessageSquare,
  Map as MapIcon,
  LogOut,
  Edit2,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Star,
  Plus,
  Compass,
  ExternalLink,
  ShieldCheck,
  Camera,
  Check,
  Layers,
  ChevronLeft,
  ChevronRight,
  Building,
  Phone,
  Lock,
  Mail
} from 'lucide-react';
import PartnerListingsManager from '../components/partner/PartnerListingsManager';
import MyBookings from '../components/booking/MyBookings';
import {
  ExploreLaterTab,
  FavoritesTab,
  TripsTab,
  ReviewsTab,
} from '../components/profile/ProfileTabs';
import EditProfileModal from '../components/profile/EditProfileModal';

const ProfilePage = () => {
  const { currentUser, logout, updateUser } = useAuth();
  const { favorites, favoriteCount, loading: favLoading, removeFavorite, refreshFavorites } = useFavorites();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Navigation tab state synced with URL search parameter
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'personal');
  const [favCategory, setFavCategory] = useState('all');

  // Edit Profile Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaveMsg, setProfileSaveMsg] = useState({ text: '', type: '' });
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    location: currentUser?.location || ''
  });

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        location: currentUser.location || ''
      });
    }
  }, [currentUser]);

  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Trip planner integration state
  const [addedTripIds, setAddedTripIds] = useState(new Set());

  // Collections data
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [trips, setTrips] = useState([]);
  const [exploreLater, setExploreLater] = useState([]);

  // Loading states
  const [dataLoading, setDataLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const handlePlanNow = (item) => {
    navigate('/trip-planner', {
      state: {
        destination: item.destinationName,
        activity: item.activityType,
        exploreLaterId: item._id,
        savedGuides: item.savedGuideIds
      }
    });
  };

  const handleRemoveExploreLaterItem = async (id) => {
    try {
      await deleteExploreLater(id);
      setExploreLater(prev => prev.filter(i => i._id !== id));
    } catch (err) {
      console.error('Error removing explore later item', err);
    }
  };

  // Load secondary data (bookings, reviews, saved trips, saved items)
  const loadUserData = async () => {
    setDataLoading(true);
    setFetchError(null);
    try {
      const [bookRes, revRes, tripRes, savedRes] = await Promise.allSettled([
        getMyBookings(),
        getMyReviews(),
        getTrips(),
        getSavedItems()
      ]);

      if (bookRes.status === 'fulfilled' && bookRes.value?.success) {
        setBookings(bookRes.value.data || []);
      }
      if (revRes.status === 'fulfilled' && revRes.value?.success) {
        setReviews(revRes.value.data || []);
      }
      if (tripRes.status === 'fulfilled' && tripRes.value?.success) {
        setTrips(tripRes.value.data || []);
      }
      if (savedRes.status === 'fulfilled' && savedRes.value?.success) {
        setExploreLater(savedRes.value.data?.exploreLater || []);
      }
    } catch (err) {
      console.error('Error fetching user dashboard data', err);
      setFetchError('Failed to load some profile records');
    } finally {
      setDataLoading(false);
    }
  };

  // If user is a Partner, auto-redirect to dedicated Partner Hub Dashboard
  useEffect(() => {
    if (currentUser?.role === 'partner') {
      navigate('/partner', { replace: true });
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser?.role !== 'partner') {
      loadUserData();
    }
  }, [currentUser]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Add item to trip planner store
  const handleAddToTrip = (dest, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const destId = dest._id || dest.id;
    useMapStore.getState().addTripDestination(dest);
    setAddedTripIds((prev) => new Set(prev).add(destId));

    setTimeout(() => {
      setAddedTripIds((prev) => {
        const next = new Set(prev);
        next.delete(destId);
        return next;
      });
    }, 2500);
  };

  // Open saved trip into dedicated trip workspace
  const handleOpenSavedTrip = (trip) => {
    if (!trip) return;
    const tripId = trip._id || trip.id;
    if (tripId) {
      navigate(`/my-trip/${tripId}`);
    } else {
      navigate('/trip-planner');
    }
  };

  // Profile update submission
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaveMsg({ text: '', type: '' });

    const trimmedName = (profileForm.name || '').trim();
    if (trimmedName.length < 2) {
      setProfileSaveMsg({ text: 'Full name must be at least 2 characters long.', type: 'error' });
      return;
    }

    const trimmedPhone = (profileForm.phone || '').trim();
    if (trimmedPhone.length > 0) {
      const digits = trimmedPhone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        setProfileSaveMsg({ text: 'Please enter a valid 10 to 15 digit mobile number.', type: 'error' });
        return;
      }
    }

    setIsSavingProfile(true);

    try {
      let uploadedImageUrl = null;

      if (selectedFile) {
        setProfileSaveMsg({ text: 'Uploading profile photo...', type: 'info' });
        try {
          const uploadRes = await uploadImage(selectedFile);
          if (uploadRes?.success && uploadRes?.image?.url) {
            uploadedImageUrl = uploadRes.image.url;
          } else if (uploadRes?.success && uploadRes?.data?.url) {
            uploadedImageUrl = uploadRes.data.url;
          } else if (uploadRes?.url) {
            uploadedImageUrl = uploadRes.url;
          }
        } catch (uploadErr) {
          console.warn('Upload endpoint error:', uploadErr);
          setProfileSaveMsg({ 
            text: 'Unable to upload photo to server. Please try a different photo or keep existing.', 
            type: 'error' 
          });
          setIsSavingProfile(false);
          return;
        }
      }

      setProfileSaveMsg({ text: 'Saving your profile...', type: 'info' });

      const payload = {
        name: trimmedName,
        phone: trimmedPhone,
        location: (profileForm.location || '').trim()
      };

      if (uploadedImageUrl) {
        payload.profileImage = uploadedImageUrl;
      }

      const res = await updateProfile(payload);
      if (res?.success && res.data) {
        setProfileSaveMsg({ text: 'Profile updated successfully!', type: 'success' });
        if (updateUser) {
          updateUser(res.data);
        }
        setProfileForm({
          name: res.data.name || '',
          email: res.data.email || '',
          phone: res.data.phone || '',
          location: res.data.location || ''
        });
        setTimeout(() => {
          setShowEditModal(false);
          setProfileSaveMsg({ text: '', type: '' });
          setSelectedFile(null);
          setPreviewUrl(null);
        }, 1200);
      } else {
        setProfileSaveMsg({ text: res?.message || 'Failed to update profile.', type: 'error' });
      }
    } catch (err) {
      console.error('Update profile error', err);
      const errorText = err?.response?.data?.message || err?.message || 'An error occurred while saving.';
      setProfileSaveMsg({ text: errorText, type: 'error' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Filtered favorites
  const filteredFavorites = useMemo(() => {
    if (!Array.isArray(favorites)) return [];
    if (favCategory === 'all') return favorites;
    return favorites.filter((f) => {
      const type = (f.itemType || f.targetType || '').toLowerCase();
      return type === favCategory.toLowerCase();
    });
  }, [favorites, favCategory]);

  // Dynamic category counts
  const categoryCounts = useMemo(() => {
    const counts = { all: favorites.length, destination: 0, stay: 0, rental: 0, activity: 0, spiritual: 0 };
    favorites.forEach((f) => {
      const type = (f.itemType || f.targetType || '').toLowerCase();
      if (counts[type] !== undefined) {
        counts[type]++;
      }
    });
    return counts;
  }, [favorites]);

  // Initials for avatar
  const initials = currentUser?.name
    ? currentUser.name.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
    : 'U';

  const rawAvatarUrl =
    currentUser?.profileImage?.url ||
    (typeof currentUser?.profileImage === 'string' ? currentUser?.profileImage : null);

  const avatarUrl = rawAvatarUrl && rawAvatarUrl.startsWith('http:')
    ? rawAvatarUrl.replace('http:', 'https:')
    : rawAvatarUrl;

  return (
    <div className="min-h-screen bg-[#faf9f6] pt-4 sm:pt-6 pb-28 sm:pb-16 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* ── Top Sleek Header ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 pb-4 border-b border-border-light/80">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-slate-50 text-slate-800 hover:text-forest-green font-bold text-xs border border-slate-200/80 shadow-2xs transition-all duration-200 group cursor-pointer"
              >
                <ChevronLeft size={14} className="text-forest-green group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Home</span>
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-forest-green bg-forest-green/10 px-2.5 py-0.5 rounded-full border border-forest-green/20">
                <span className="w-1.5 h-1.5 rounded-full bg-forest-green animate-pulse"></span>
                Discovery Uttarakhand
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight font-display">
              My Travel Profile
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm font-medium mt-0.5">
              Plan your journeys, save places and manage your personal trips in Uttarakhand.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition-all duration-200 border border-rose-200/70 text-xs uppercase tracking-wider shadow-2xs hover:shadow cursor-pointer"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>

        {/* ── Main Layout: Profile Sidebar + Tabs Panel ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: User Profile Card (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="bg-white rounded-2xl p-5 md:p-6 card-shadow border border-border-light/60 flex flex-col items-center text-center relative overflow-hidden">
              {/* Subtle decorative background accent */}
              <div className="absolute -top-12 -right-12 w-28 h-28 bg-beige/50 rounded-full blur-xl pointer-events-none" />

              {/* Avatar */}
              <div className="relative mb-3 group">
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden border-3 border-white shadow-md bg-gradient-to-br from-forest-green to-dark-green flex items-center justify-center text-white text-2xl font-black font-display select-none">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={currentUser?.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <button
                  onClick={() => setShowEditModal(true)}
                  className="absolute bottom-0 right-0 p-1.5 bg-white text-text-dark hover:text-forest-green rounded-full shadow-md border border-border-light transition-colors cursor-pointer"
                  title="Edit Avatar"
                  aria-label="Edit Avatar"
                >
                  <Camera size={13} />
                </button>
              </div>

              {/* Name & Role */}
              <h2 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-wide leading-tight mb-0.5 font-display">
                {currentUser?.name || 'Uttarakhand Traveler'}
              </h2>
              <p className="text-xs text-slate-500 font-medium break-all mb-2.5">
                {currentUser?.email}
              </p>

              <div className="flex items-center gap-1.5 mb-4">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-forest-green/10 text-forest-green text-[10px] font-black uppercase tracking-wider rounded-full border border-forest-green/20">
                  <ShieldCheck size={12} />
                  {currentUser?.role === 'admin' ? 'Administrator' : 'Traveler'}
                </span>
                {currentUser?.location && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-beige text-text-dark text-[10px] font-bold rounded-full border border-border-light">
                    <MapPin size={10} className="text-earth-brown" />
                    {typeof currentUser.location === 'string' ? currentUser.location : (currentUser.location?.address || currentUser.location?.name || 'Uttarakhand')}
                  </span>
                )}
              </div>

              {/* Real Stats Counters */}
              <div className="w-full grid grid-cols-3 gap-1.5 py-3 px-2 my-1 bg-[#faf9f6] rounded-xl border border-border-light/60">
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-forest-green tabular-nums font-display">
                    {favoriteCount}
                  </span>
                  <span className="text-[10px] font-bold text-muted-text uppercase tracking-wider">
                    Saved
                  </span>
                </div>
                <div className="flex flex-col items-center border-x border-border-light/80">
                  <span className="text-lg font-black text-forest-green tabular-nums font-display">
                    {trips.length}
                  </span>
                  <span className="text-[10px] font-bold text-muted-text uppercase tracking-wider">
                    Trips
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-forest-green tabular-nums font-display">
                    {reviews.length}
                  </span>
                  <span className="text-[10px] font-bold text-muted-text uppercase tracking-wider">
                    Reviews
                  </span>
                </div>
              </div>

              {/* Edit Profile Button */}
              <button
                onClick={() => setShowEditModal(true)}
                className="w-full mt-3 py-2 px-3 bg-white hover:bg-beige/40 text-forest-green hover:text-dark-green font-bold text-xs uppercase tracking-wider rounded-xl border border-forest-green/30 hover:border-forest-green transition-all duration-200 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer active:scale-98"
              >
                <Edit2 size={13} />
                <span>Edit Profile</span>
              </button>
            </div>

            {/* Quick Trip Planner Banner */}
            <div className="bg-gradient-to-br from-forest-green to-dark-green text-white rounded-2xl p-5 card-shadow flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-black tracking-widest uppercase text-white/80 bg-white/10 px-2 py-0.5 rounded-full inline-block mb-2">
                  Interactive Route Tool
                </span>
                <h3 className="text-base font-black font-display leading-snug mb-1.5">
                  Plan Your Uttarakhand Journey
                </h3>
                <p className="text-xs text-white/80 leading-relaxed mb-3.5">
                  Add saved destinations to your route and visualize scenic driving times through the Himalayas.
                </p>
              </div>
              <Link
                to="/trip-planner"
                className="inline-flex items-center justify-center gap-1.5 bg-white text-forest-green hover:bg-beige font-black text-xs uppercase tracking-wider py-2 px-3.5 rounded-xl transition-all duration-200 shadow-2xs cursor-pointer"
              >
                <Compass size={13} />
                <span>Open Trip Planner</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Dashboard Navigation & Tabs (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Horizontal Tabs Header */}
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
              <button
                onClick={() => setActiveTab('explore-later')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'explore-later'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <Compass size={16} />
                <span>Explore Later</span>
                <span
                  className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === 'explore-later' ? 'bg-white/20 text-white' : 'bg-beige text-text-dark'
                  }`}
                >
                  {exploreLater.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'favorites'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <Heart size={16} className={activeTab === 'favorites' ? 'fill-white' : 'text-forest-green'} />
                <span>My Favorites</span>
                <span
                  className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === 'favorites' ? 'bg-white/20 text-white' : 'bg-beige text-text-dark'
                  }`}
                >
                  {favoriteCount}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('trips')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'trips'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <MapIcon size={16} />
                <span>Saved Trips</span>
                <span
                  className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === 'trips' ? 'bg-white/20 text-white' : 'bg-beige text-text-dark'
                  }`}
                >
                  {trips.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'bookings'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <Calendar size={16} />
                <span>My Bookings</span>
                <span
                  className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === 'bookings' ? 'bg-white/20 text-white' : 'bg-beige text-text-dark'
                  }`}
                >
                  {bookings.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('reviews')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'reviews'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <MessageSquare size={16} />
                <span>My Reviews</span>
                <span
                  className={`ml-1 text-[11px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === 'reviews' ? 'bg-white/20 text-white' : 'bg-beige text-text-dark'
                  }`}
                >
                  {reviews.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('partner')}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider whitespace-nowrap transition-all duration-200 shadow-sm ${
                  activeTab === 'partner'
                    ? 'bg-forest-green text-white shadow-md'
                    : 'bg-white text-text-dark hover:bg-beige/60 border border-border-light/70'
                }`}
              >
                <Building size={16} />
                <span>Partner Hub</span>
              </button>
            </div>

            {/* Error Banner if any */}
            {fetchError && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between text-rose-800 text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className="text-rose-500" />
                  <span>{fetchError}</span>
                </div>
                <button
                  onClick={() => {
                    loadUserData();
                    refreshFavorites();
                  }}
                  className="px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-900 rounded-lg text-xs font-bold transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            {/* ── TAB 0: EXPLORE LATER ────────────────────────────────────────── */}
            {activeTab === 'explore-later' && (
              <ExploreLaterTab
                exploreLater={exploreLater}
                onPlanNow={handlePlanNow}
                onRemove={handleRemoveExploreLaterItem}
              />
            )}

            {/* ── TAB 1: MY FAVORITES ────────────────────────────────────────── */}
            {activeTab === 'favorites' && (
              <FavoritesTab
                favorites={favorites}
                favoriteCount={favoriteCount}
                filteredFavorites={filteredFavorites}
                favCategory={favCategory}
                setFavCategory={setFavCategory}
                categoryCounts={categoryCounts}
                favLoading={favLoading}
                removeFavorite={removeFavorite}
                addedTripIds={addedTripIds}
                handleAddToTrip={handleAddToTrip}
              />
            )}

            {/* ── TAB 2: SAVED TRIPS ─────────────────────────────────────────── */}
            {activeTab === 'trips' && (
              <TripsTab
                trips={trips}
                dataLoading={dataLoading}
                onOpenSavedTrip={handleOpenSavedTrip}
              />
            )}

            {/* ── TAB 3: MY BOOKINGS ─────────────────────────────────────────── */}
            {activeTab === 'bookings' && <MyBookings />}

            {/* ── TAB 4: MY REVIEWS ──────────────────────────────────────────── */}
            {activeTab === 'reviews' && (
              <ReviewsTab reviews={reviews} dataLoading={dataLoading} />
            )}

            {/* Tab 5: Partner Marketplace & Listings Manager */}
            {activeTab === 'partner' && (
              <PartnerListingsManager />
            )}
          </div>
        </div>
      </div>

      {/* ── EDIT PROFILE MODAL ──────────────────────────────────────────────── */}
      {showEditModal && (
        <EditProfileModal
          onClose={() => setShowEditModal(false)}
          profileSaveMsg={profileSaveMsg}
          setProfileSaveMsg={setProfileSaveMsg}
          handleSaveProfile={handleSaveProfile}
          previewUrl={previewUrl}
          initials={initials}
          setSelectedFile={setSelectedFile}
          setPreviewUrl={setPreviewUrl}
          profileForm={profileForm}
          setProfileForm={setProfileForm}
          isSavingProfile={isSavingProfile}
        />
      )}
    </div>
  );
};

export default ProfilePage;
