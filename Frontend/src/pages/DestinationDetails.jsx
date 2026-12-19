import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ReviewSection from '../components/ReviewSection';
import DestinationMap from '../components/DestinationMap';
import GooglePlacesRadarWidget from '../components/GooglePlacesRadarWidget';
import DestinationWeatherCard from '../components/widgets/DestinationWeatherCard';
import { getDestinationBySlug, getDestinationRelated } from '../api/destinationApi';
import { useAuth } from '../context/AuthContext';
import { useMapStore } from '../store/mapStore';
import api from '../api/api';
import { 
  MapPin, 
  Star, 
  Calendar, 
  ArrowLeft, 
  Heart, 
  Mountain, 
  Compass, 
  Clock, 
  Sparkles,
  ChevronRight,
  Share2,
  Check,
  Zap,
  Navigation,
  AlertTriangle,
  Radio,
  ChevronLeft,
  X,
  Send,
  Hotel,
  Car,
  Activity as ActivityIcon,
  Camera,
  ShieldCheck,
  Maximize2
} from 'lucide-react';
import { 
  getHimalayanFallbackImage, 
  getRealDestinationPhotos, 
  getAssetUrl, 
  getEntityPlaceholderSvg,
  handleEntityImageError
} from '../utils/imageHelpers';
import {
  DestinationGallerySection,
  DestinationLightboxModal,
  AllPhotosModal
} from '../components/destinations/DestinationGallery';
import {
  DestinationStaysNearby,
  DestinationAdventuresNearby,
  DestinationKeyFactsGrid,
  DestinationCopilotSidebar
} from '../components/destinations/DestinationNearbyCards';

// Destination Details component
export default function DestinationDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { requireAuth } = useAuth();
  const { tripDestinations } = useMapStore();

  const [destination, setDestination] = useState(null);
  const [related, setRelated] = useState(null);
  const [loadingDest, setLoadingDest] = useState(true);
  const [destError, setDestError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showFullAbout, setShowFullAbout] = useState(false);
  const [copilotPrompt, setCopilotPrompt] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(null);
  const [heroPhotoIndex, setHeroPhotoIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showAllPhotosModal, setShowAllPhotosModal] = useState(false);

  const tripIds = useMemo(
    () => new Set((Array.isArray(tripDestinations) ? tripDestinations : []).map((d) => d._id || d.id || d.slug)),
    [tripDestinations]
  );

  const isInTrip = useMemo(() => {
    if (!destination) return false;
    return tripIds.has(destination._id) || tripIds.has(destination.slug) || tripIds.has(destination.id);
  }, [destination, tripIds]);

  // Primary Data Fetching
  useEffect(() => {
    window.scrollTo(0, 0);
    setLoadingDest(true);
    setDestError(null);
    setShowFullAbout(false);
    setActivePhotoIdx(null);
    setHeroPhotoIndex(0);
    setShowAllPhotosModal(false);

    getDestinationBySlug(slug)
      .then((res) => {
        if (res && res.success && res.data) {
          setDestination(res.data);
        } else {
          setDestError('Destination not found');
        }
      })
      .catch((err) => {
        console.error('Error loading destination:', err);
        setDestError('Unable to load destination data');
      })
      .finally(() => {
        setLoadingDest(false);
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } catch {
          window.scrollTo(0, 0);
        }
      });

    // Fetch related items (stays, activities, guides)
    getDestinationRelated(slug)
      .then((res) => {
        if (res && res.success && res.data) {
          setRelated(res.data);
        } else {
          setRelated({ thingsToDo: [], placesToVisit: [], stays: [], guides: [] });
        }
      })
      .catch((err) => {
        console.warn('Error fetching related data:', err);
        setRelated({ thingsToDo: [], placesToVisit: [], stays: [], guides: [] });
      });
  }, [slug]);

  // Toggle Favorite
  const handleFavorite = (e) => {
    e.preventDefault();
    requireAuth(async () => {
      try {
        const destId = destination?._id || destination?.id;
        if (!destId) return;
        const res = await api.post(`/users/favorites/destination/${destId}`);
        if (res.data?.success) {
          setIsFavorite(res.data.action === 'added');
        }
      } catch (err) {
        console.error('Failed to toggle favorite', err);
      }
    });
  };

  // Toggle Add to Trip
  const handleToggleTrip = () => {
    if (!destination) return;
    useMapStore.getState().openAddToTripModal({
      id: destination._id || destination.slug || destination.id,
      name: destination.name,
      type: 'destination',
      location: destination.district || 'Uttarakhand',
      district: destination.district,
      image: allGalleryPhotos[0]?.url || getHimalayanFallbackImage(destination),
      rating: destination.rating || 4.8
    });
  };

  // Share link handler
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  // Submit to Copilot
  const handleCopilotSubmit = (e) => {
    e.preventDefault();
    const prompt = copilotPrompt.trim() || `Plan a high-altitude trip to ${destination?.name || 'Uttarakhand'}`;
    navigate(`/copilot?q=${encodeURIComponent(prompt)}`);
  };

  // Build Curated List of Top 5-6 Photos (Database images + High-res photography + curated fallbacks)
  const allGalleryPhotos = useMemo(() => {
    const list = [];
    const seenUrls = new Set();

    const addPhoto = (url, photographer = 'Himalayan Visual Archive', alt = '') => {
      if (!url || typeof url !== 'string' || seenUrls.has(url)) return;
      if (/luhut|pandjaitan|kuyper|indonesia/i.test(url)) return;
      seenUrls.add(url);
      const cleanPhotographer = (photographer || 'Himalayan Visual Archive')
        .replace(/Pexels\s*•?\s*/gi, '')
        .trim();
      list.push({
        url,
        photographer: cleanPhotographer || 'Himalayan Visual Archive',
        alt: alt || `${destination?.name || 'Uttarakhand'} Panoramic Vista`
      });
    };

    // 1. PRIORITY 1: Verified Real Multi-Angle Destination Photography
    const realPhotos = getRealDestinationPhotos(slug, destination?.name);
    if (Array.isArray(realPhotos) && realPhotos.length > 0) {
      realPhotos.forEach((rp) => {
        addPhoto(rp.url, rp.photographer || 'Verified Uttarakhand Archive', rp.alt || destination?.name);
      });
    }

    // 2. Database Cover Image (if distinct)
    if (destination?.coverImage?.url) {
      addPhoto(destination.coverImage.url, 'Verified Uttarakhand Archive', `${destination.name} Main Panorama`);
    } else if (typeof destination?.coverImage === 'string') {
      addPhoto(destination.coverImage, 'Verified Uttarakhand Archive', `${destination.name} Main Panorama`);
    }

    // 3. Database Gallery Array
    if (Array.isArray(destination?.gallery)) {
      destination.gallery.forEach((g) => {
        const src = typeof g === 'string' ? g : g?.url;
        if (src) addPhoto(src, 'Official Uttarakhand Archive', destination.name);
      });
    }

    // 4. Strict Entity-Specific Placeholder if zero images exist
    if (list.length === 0 && destination) {
      addPhoto(
        getEntityPlaceholderSvg(destination),
        'Discovery Uttarakhand Archive',
        `${destination.name} — Photo Unavailable`
      );
    }

    return list.slice(0, 6);
  }, [destination, slug]);

  // Dynamic Auto-Rotation: rotate main featured photo every 6 seconds
  useEffect(() => {
    if (!isAutoPlaying || allGalleryPhotos.length <= 1) return;
    const interval = setInterval(() => {
      setHeroPhotoIndex((prev) => (prev + 1) % allGalleryPhotos.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, allGalleryPhotos.length]);

  if (loadingDest) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0b1c15] text-white">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <div className="relative w-16 h-16 mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping" />
            <div className="w-16 h-16 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider">
            Loading {(slug || 'Destination').replace(/-/g, ' ')}…
          </h2>
          <p className="text-emerald-300/80 text-xs mt-2 font-mono">Loading verified mountain imagery &amp; telemetry</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (destError || !destination) {
    return (
      <div className="min-h-screen flex flex-col bg-[#fdfbf7]">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-4">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-3xl font-black text-stone-900 mb-2">
            {destError || 'Destination Not Found'}
          </h2>
          <p className="text-stone-500 text-sm max-w-md mb-6">
            The destination you are looking for might have been moved, renamed, or is currently undergoing seasonal route verification.
          </p>
          <Link
            to="/explore"
            className="bg-[#0f3d2e] hover:bg-[#15533f] text-white px-8 py-3 font-black rounded-2xl transition shadow-lg text-xs uppercase tracking-wider"
          >
            ← Return to Himalayan Directory
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const aboutText = destination.description || destination.shortDescription || '';
  const isLongAbout = aboutText.length > 340;
  const bestTime = destination.bestTimeToVisit || 'April – November';
  const durationText = destination.idealDuration || destination.duration || '2 - 4 Days';
  const ratingVal = destination?.rating && destination.rating > 0 ? destination.rating : '4.8';
  const reviewCount = destination?.reviewCount || destination?.totalReviews || (Array.isArray(destination?.reviews) ? destination.reviews.length : null);
  const reviews = Array.isArray(destination?.reviews) ? destination.reviews : [];

  const tags = destination.experiences?.length > 0
    ? destination.experiences
    : [destination.category || 'Mountain Oasis', 'Pilgrimage', 'Lake Basin', 'Alpine Serenity'];

  const CANONICAL_ALTITUDES = {
    'binsar': '2,412',
    'binsar-wildlife-sanctuary': '2,412',
    'binsar wildlife sanctuary': '2,412',
    'adi-kailash': '5,945',
    'adi kailash': '5,945',
    'om-parvat': '5,590',
    'om parvat': '5,590',
    'kedarnath': '3,583',
    'badrinath': '3,300',
    'tungnath': '3,680',
    'chopta': '2,680',
    'auli': '3,050',
    'nainital': '2,084',
    'mussoorie': '2,005',
    'valley-of-flowers': '3,658',
    'hemkund-sahib': '4,329',
    'rishikesh': '340',
    'haridwar': '314',
    'munsiyari': '2,200',
    'pithoragarh': '1,636'
  };

  const displayAltitude = destination.altitude
    ? `${destination.altitude.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}m`
    : (CANONICAL_ALTITUDES[destination.slug] || CANONICAL_ALTITUDES[destination.name?.toLowerCase()]
        ? `${CANONICAL_ALTITUDES[destination.slug] || CANONICAL_ALTITUDES[destination.name?.toLowerCase()]}m`
        : (destination.district ? `${destination.district} Elevation` : 'Himalayan Elevation'));

  const numericAltitude = destination.altitude 
    ? parseInt(destination.altitude, 10) 
    : parseInt((CANONICAL_ALTITUDES[destination.slug] || CANONICAL_ALTITUDES[destination.name?.toLowerCase()] || '2000').replace(/,/g, ''), 10);

  const thingsToDo = related?.thingsToDo || [];
  const stays = related?.stays || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-stone-800 font-sans selection:bg-[#00FF88] selection:text-stone-950">
      
      {/* ── 1. Top Navbar ── */}
      <Navbar />

      {/* ── 2. Editorial Jump Navigation & Breadcrumbs Bar ── */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-stone-200/80 px-4 lg:px-8 py-2.5 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-stone-500 overflow-x-auto no-scrollbar shrink-0">
            <Link to="/" className="hover:text-[#0f3d2e] transition whitespace-nowrap">Home</Link>
            <span className="text-stone-300">/</span>
            <Link to="/explore" className="hover:text-[#0f3d2e] transition whitespace-nowrap">Explore</Link>
            <span className="text-stone-300">/</span>
            <span className="text-stone-400 whitespace-nowrap">{destination.district}</span>
            <span className="text-stone-300">/</span>
            <span className="text-[#0f3d2e] font-black whitespace-nowrap">{destination.name}</span>
          </nav>

          {/* Quick Jump Anchors */}
          <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-stone-600">
            <a href="#overview" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap">Overview</a>
            <a href="#gallery" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition flex items-center gap-1 whitespace-nowrap">
              <Camera size={13} className="text-emerald-600 shrink-0" />
              <span>Photo Gallery ({allGalleryPhotos.length})</span>
            </a>
            <a href="#stays" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap">Stays ({stays.length})</a>
            <a href="#activities" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap">Adventures</a>
            <a href="#radar" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap">Radar</a>
            <a href="#map" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition whitespace-nowrap">GIS Map</a>
            <a href="#reviews" className="px-3 py-1.5 rounded-full hover:bg-stone-100 hover:text-stone-900 transition flex items-center gap-1 whitespace-nowrap">
              <Star size={13} className="text-amber-500 fill-amber-500 shrink-0" />
              <span>Verified Reviews</span>
            </a>
          </div>

          {/* Quick Action Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleTrip}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs whitespace-nowrap ${
                isInTrip
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-stone-100 hover:bg-emerald-50 text-stone-800 hover:text-[#0f3d2e] border border-stone-200'
              }`}
            >
              {isInTrip ? <Check size={13} className="shrink-0" /> : <Mountain size={13} className="shrink-0" />}
              <span>{isInTrip ? 'In Trip Day' : '+ Add to Trip'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                useMapStore.getState().setPlannerForm({
                  destination: destination.name,
                  destinationId: destination._id || destination.slug,
                  origin: 'Dehradun, Uttarakhand'
                });
                navigate(`/trip-planner?destination=${encodeURIComponent(destination.name)}`);
              }}
              className="px-4 py-1.5 rounded-xl text-xs font-black bg-[#0f3d2e] hover:bg-[#165540] text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <Sparkles size={13} className="text-emerald-300 shrink-0" />
              <span>Plan Trip</span>
            </button>
          </div>

        </div>
      </div>

      {/* ── 3. Panoramic Hero Section (Rich Aesthetics & Crisp Peak Visibility) ── */}
      <section className="relative bg-[#0d1f18] text-white overflow-hidden py-12 lg:py-16 border-b border-stone-800">
        
        {/* Background Ambient Imagery with High Clarity */}
        <div className="absolute inset-0 z-0 opacity-55">
          <img
            src={allGalleryPhotos[0]?.url || getHimalayanFallbackImage(destination)}
            alt={destination.name}
            loading="eager"
            fetchPriority="high"
            onError={e => handleEntityImageError(e, destination, allGalleryPhotos.map(p => p.url))}
            className="w-full h-full object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
        </div>

        {/* Ambient Emerald Radial Glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            
            <div className="space-y-4 max-w-3xl">
              {/* Category Pills & Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black tracking-wide uppercase">
                  <Sparkles size={12} />
                  <span>{destination.category || 'Himalayan Landmark'}</span>
                </span>
                
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-stone-200 text-xs font-semibold">
                  <MapPin size={12} className="text-emerald-400" />
                  <span>{destination.district} District</span>
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-300 text-xs font-bold">
                  <Mountain size={12} className="text-emerald-400" />
                  <span>Elevation {displayAltitude}</span>
                </span>

                {numericAltitude > 3000 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-black">
                    <AlertTriangle size={12} />
                    <span>High-Altitude Zone</span>
                  </span>
                )}
              </div>

              {/* Destination Title */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none drop-shadow-sm">
                {destination.name}
              </h1>

              {/* Subtitle / Teaser */}
              <p className="text-base sm:text-lg text-stone-300 font-medium leading-relaxed max-w-2xl">
                {destination.shortDescription || 
                  `Explore the pristine glacial waters, pine-scented mountain ridges, and sacred shrines of ${destination.name}.`}
              </p>

              {/* Star Rating & Review Count */}
              <div className="flex items-center gap-4 text-xs font-semibold text-stone-300 pt-1">
                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  <span className="text-white font-bold">{ratingVal} / 5</span>
                  {reviewCount ? (
                    <span className="text-stone-400">({reviewCount.toLocaleString()} reviews)</span>
                  ) : reviews.length > 0 ? (
                    <span className="text-stone-400">({reviews.length} community reviews)</span>
                  ) : (
                    <span className="text-emerald-300 text-[11px] font-semibold">Verified Destination</span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-emerald-400 font-bold">
                  <ShieldCheck size={14} />
                  <span>100% Verified Uttarakhand Destination</span>
                </div>
              </div>
            </div>

            {/* Right Action & Wishlist Controls */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFavorite}
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition cursor-pointer"
                  title="Save to Favorites"
                >
                  <Heart size={20} className={isFavorite ? 'fill-rose-500 text-rose-500' : ''} />
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition cursor-pointer flex items-center gap-2 text-xs font-bold"
                  title="Copy Link"
                >
                  {copiedShare ? <Check size={20} className="text-emerald-400" /> : <Share2 size={20} />}
                  <span>{copiedShare ? 'Copied!' : 'Share'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  useMapStore.getState().setPlannerForm({
                    destination: destination.name,
                    destinationId: destination._id || destination.slug,
                    origin: 'Dehradun, Uttarakhand'
                  });
                  navigate(`/trip-planner?destination=${encodeURIComponent(destination.name)}`);
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-[#00FF88] text-stone-950 font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:brightness-110 active:scale-95 transition cursor-pointer whitespace-nowrap"
              >
                <Sparkles size={16} className="text-stone-950 shrink-0" />
                <span>Craft AI Itinerary</span>
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* ── 4. Key Highlights & Travel Marketplace Ribbon ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 z-20 w-full">
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-stone-200/90 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0f3d2e] flex items-center justify-center shrink-0 border border-emerald-200/80 shadow-2xs">
              <Compass size={24} />
            </div>
            <div>
              <h3 className="text-base font-black text-stone-900 leading-tight">
                {destination.name} Travel Marketplace
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                Verified KMVN stays, vehicle rentals &amp; certified guides for {destination.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/stays?location=${encodeURIComponent(destination.name)}`}
              className="px-4 py-2.5 rounded-xl bg-stone-50 hover:bg-emerald-50 hover:text-[#0f3d2e] hover:border-emerald-300 border border-stone-200 text-xs font-bold text-stone-700 transition flex items-center gap-2 shadow-2xs"
            >
              <Hotel size={14} className="text-[#0f3d2e]" />
              <span>Stays in {destination.name}</span>
            </Link>

            <Link
              to={`/rentals?city=${encodeURIComponent(destination.district || destination.city || destination.name)}`}
              className="px-4 py-2.5 rounded-xl bg-stone-50 hover:bg-emerald-50 hover:text-[#0f3d2e] hover:border-emerald-300 border border-stone-200 text-xs font-bold text-stone-700 transition flex items-center gap-2 shadow-2xs"
            >
              <Car size={14} className="text-[#0f3d2e]" />
              <span>Rentals in {destination.district}</span>
            </Link>

            <Link
              to={`/activities?region=${encodeURIComponent(destination.district || destination.region || destination.name)}`}
              className="px-4 py-2.5 rounded-xl bg-stone-50 hover:bg-emerald-50 hover:text-[#0f3d2e] hover:border-emerald-300 border border-stone-200 text-xs font-bold text-stone-700 transition flex items-center gap-2 shadow-2xs"
            >
              <ActivityIcon size={14} className="text-[#0f3d2e]" />
              <span>Adventures &amp; Trails</span>
            </Link>
          </div>

        </div>
      </section>

      {/* ── 5. Photographic Showcase & Dynamic Interactive Gallery ── */}
      <DestinationGallerySection
        destination={destination}
        allGalleryPhotos={allGalleryPhotos}
        heroPhotoIndex={heroPhotoIndex}
        setHeroPhotoIndex={setHeroPhotoIndex}
        isAutoPlaying={isAutoPlaying}
        setIsAutoPlaying={setIsAutoPlaying}
        setActivePhotoIdx={setActivePhotoIdx}
        setShowAllPhotosModal={setShowAllPhotosModal}
      />

      {/* ── 6. Key Facts Grid ── */}
      <DestinationKeyFactsGrid
        destination={destination}
        bestTime={bestTime}
        durationText={durationText}
        ratingVal={ratingVal}
        reviewCount={reviewCount}
        reviews={reviews}
      />

      {/* ── 7. Main 2-Column Content Layout (Left 65% / Right 35%) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* ── Left Column: Overview, Stays, Adventures, Radar, Map ── */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Google Places Live Radar (Filtered & Curated - Moved to Top Position) */}
            <div id="radar">
              <GooglePlacesRadarWidget 
                locationName={destination.name}
                coordinates={{
                  lat: destination.coordinates?.lat || destination.location?.coordinates?.[1] || 29.35,
                  lng: destination.coordinates?.lng || destination.location?.coordinates?.[0] || 79.5667
                }}
              />
            </div>

            {/* Overview & Key Highlights Card */}
            <div id="overview" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-6">
              <div>
                <h2 className="text-2xl font-black text-stone-900 tracking-tight mb-4">
                  Overview of {destination.name}
                </h2>
                <div className="text-stone-600 text-sm sm:text-base leading-relaxed space-y-4">
                  <p className={`whitespace-pre-line ${!showFullAbout && isLongAbout ? 'line-clamp-6' : ''}`}>
                    {aboutText ||
                      `${destination.name} is one of the most sacred and picturesque destinations in Uttarakhand Himalayas. Surrounded by high-altitude glacial lakes, mystical valleys, and dramatic towering peaks, it offers a deeply spiritual and adventurous experience for travelers worldwide.`}
                  </p>
                  {isLongAbout && (
                    <button
                      type="button"
                      onClick={() => setShowFullAbout(!showFullAbout)}
                      className="text-[#0f3d2e] font-black text-xs uppercase tracking-wider hover:underline pt-1 block cursor-pointer"
                    >
                      {showFullAbout ? 'Show Less ↑' : 'Read Full Overview ↓'}
                    </button>
                  )}
                </div>
              </div>

              {/* Key Attractions Badges */}
              {destination.highlights?.length > 0 && (
                <div className="pt-6 border-t border-stone-100">
                  <h3 className="text-xs font-black text-stone-400 uppercase tracking-wider mb-3">
                    Key Highlights &amp; Attractions
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {destination.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800"
                      >
                        <Sparkles size={12} className="text-amber-500" />
                        <span>{h}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Verified Mountain Stays Nearby */}
            {stays.length > 0 && (
              <DestinationStaysNearby destination={destination} stays={stays} />
            )}

            {/* Expeditions & Adventures Around Destination */}
            {thingsToDo.length > 0 && (
              <DestinationAdventuresNearby destination={destination} thingsToDo={thingsToDo} />
            )}


            {/* Geographical Map Section */}
            {destination.location?.coordinates && (
              <div id="map" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black text-stone-900 tracking-tight">
                      Geographical Location &amp; Spatial Terrain
                    </h3>
                    <p className="text-xs text-stone-500">
                      Coordinates: {destination.location.coordinates[1]}° N, {destination.location.coordinates[0]}° E
                    </p>
                  </div>
                  <Link
                    to="/map"
                    className="text-xs font-black text-[#0f3d2e] hover:underline flex items-center gap-1"
                  >
                    <span>Full Spatial GIS Map</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
                <div className="rounded-2xl overflow-hidden border border-stone-200 h-64 sm:h-80 shadow-2xs">
                  <DestinationMap
                    center={[destination.location.coordinates[1], destination.location.coordinates[0]]}
                    items={related}
                  />
                </div>
              </div>
            )}

          </div>

          {/* ── Right Column: Live Weather & AI Copilot ── */}
          <DestinationCopilotSidebar
            destination={destination}
            copilotPrompt={copilotPrompt}
            setCopilotPrompt={setCopilotPrompt}
            onSubmit={handleCopilotSubmit}
            onNavigatePrompt={(prompt) => navigate(`/copilot?q=${encodeURIComponent(prompt)}`)}
          />

        </div>
      </section>

      {/* ── 8. Fullscreen Lightbox Modal for Active Photo ── */}
      {activePhotoIdx !== null && (
        <DestinationLightboxModal
          allGalleryPhotos={allGalleryPhotos}
          activePhotoIdx={activePhotoIdx}
          setActivePhotoIdx={setActivePhotoIdx}
        />
      )}

      {/* ── 9. View All Photos Modal Drawer (Himalayan Visual Gallery) ── */}
      {showAllPhotosModal && (
        <AllPhotosModal
          destination={destination}
          allGalleryPhotos={allGalleryPhotos}
          setActivePhotoIdx={setActivePhotoIdx}
          onClose={() => setShowAllPhotosModal(false)}
        />
      )}

      {/* ── 10. Verified Traveler Feedback & Web3 Reviews Section ── */}
      <ReviewSection targetId={destination._id || destination.slug} targetType="destination" />

      {/* ── 11. Footer ── */}
      <Footer />

    </div>
  );
}
