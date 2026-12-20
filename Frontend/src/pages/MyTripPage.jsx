import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import TripWorkspaceMap from '../components/planner/TripWorkspaceMap';
import DayCard from '../components/planner/DayCard';
import WorkspaceAdvisories from '../components/planner/WorkspaceAdvisories';
import ModifyTripModal from '../components/planner/ModifyTripModal';
import BudgetBreakdownCard from '../components/planner/BudgetBreakdownCard';
import BookingModal from '../components/booking/BookingModal';
import EscrowOtpModal from '../components/booking/EscrowOtpModal';
import TruthBadge from '../components/common/TruthBadge';
import { useMapStore } from '../store/mapStore';
import { useAuth } from '../context/AuthContext';
import { createTrip, getTripById, updateTrip } from '../api/tripApi';
import { getGuides } from '../api/guideApi';
import { getStays } from '../api/stayApi';
import { getActivities } from '../api/activityApi';
import { getDestinations } from '../api/destinationApi';
import { getRecommendations } from '../api/recommendationApi';
import { calculateBudget } from '../api/budgetApi';
import { generateAiPlan } from '../api/aiApi';
import AiTripPlanCard from '../components/planner/AiTripPlanCard';
import WeatherWidget from '../components/planner/WeatherWidget';
import { generatePersonalizedTripPlan } from '../utils/itineraryGenerator';

import { 
  MapPin, 
  Calendar, 
  Car, 
  Users, 
  Compass, 
  Sparkles, 
  Bookmark, 
  Check, 
  AlertCircle, 
  ChevronLeft, 
  Edit3, 
  ShieldCheck, 
  Mountain, 
  Loader2,
  Navigation,
  ArrowRight,
  Wallet,
  Clock,
  ExternalLink,
  Bike,
  KeyRound,
  Lock,
  CheckCircle2
} from 'lucide-react';
import FloatingSosBottomSheet from '../components/safety/FloatingSosBottomSheet';
import {
  TripAtAGlanceGrid,
  EscrowStatusBanner,
  OptionalRecommendationsSection,
  TripHeader,
  TripDayRibbon,
  TripMapSidebar,
  TripEmptyState,
  TripLoadingState,
  TripMobileTabs
} from '../components/planner/MyTripSections';

export default function MyTripPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const { requireAuth } = useAuth();

  const {
    activeTripSession,
    setActiveTripSession,
    activeDayIndex,
    setActiveDayIndex,
    allActivities,
    allStays,
    allDestinations,
    setActivities,
    setStays,
    setDestinations
  } = useMapStore();

  // Local states
  const [session, setSession] = useState(activeTripSession);
  const [loading, setLoading] = useState(!activeTripSession);
  const [guides, setGuides] = useState([]);
  const [allRentals, setAllRentals] = useState([]);
  const [saveStatus, setSaveStatus] = useState('IDLE'); // 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR'
  const [saveMessage, setSaveMessage] = useState('');
  const [isModifyOpen, setIsModifyOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState('itinerary'); // 'itinerary' | 'map'

  // Phase 1 Engines state
  const [budgetData, setBudgetData] = useState(null);
  const [engineRecs, setEngineRecs] = useState({ stays: [], guides: [], activities: [] });

  // Phase 2 AI Planner state
  const [aiPlan, setAiPlan] = useState(null);
  const [aiMeta, setAiMeta] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  // Edit modal draft state
  const [editDuration, setEditDuration] = useState('3 Days');
  const [editPace, setEditPace] = useState('Balanced');
  const [editTransport, setEditTransport] = useState('By Car');

  // Booking modal state (Phase 4)
  const [bookingModalState, setBookingModalState] = useState({
    isOpen: false,
    item: null,
    defaultStartDate: '',
    defaultEndDate: ''
  });

  // Feature 14: Escrow Protection state
  const [showEscrowModal, setShowEscrowModal] = useState(false);
  const [activeEscrowBooking, setActiveEscrowBooking] = useState(() => {
    try {
      const saved = localStorage.getItem('active_escrow_booking');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return {
      _id: 'bk-traveler-escrow',
      id: 'bk-traveler-escrow',
      bookingReference: 'DU-2026-UK07',
      checkInOtp: '7294',
      amount: 3200,
      totalAmount: 3200,
      itemTitle: 'Himalayan Eco Stay & Fleet',
      escrowStatus: 'HELD_IN_ESCROW',
      status: 'CONFIRMED'
    };
  });

  const handleBookStay = (stay, day) => {
    requireAuth(() => {
      const now = Date.now();
      const sDate = new Date(now + ((day?.dayNumber || 1) - 1) * 86400000).toISOString().slice(0, 10);
      const eDate = new Date(now + (day?.dayNumber || 1) * 86400000).toISOString().slice(0, 10);
      setBookingModalState({
        isOpen: true,
        item: stay,
        defaultStartDate: sDate,
        defaultEndDate: eDate
      });
    });
  };

  // Day card DOM refs for smooth scrolling from map clicks
  const dayCardRefs = useRef({});

  // Load guides, stays, rentals & destinations
  useEffect(() => {
    const loadExtraData = async () => {
      try {
        const [guidesRes, staysRes, actRes, destRes] = await Promise.allSettled([
          getGuides(),
          (!allStays || allStays.length === 0) ? getStays() : Promise.resolve({ data: allStays }),
          (!allActivities || allActivities.length === 0) ? getActivities() : Promise.resolve({ data: allActivities }),
          (!allDestinations || allDestinations.length === 0) ? getDestinations() : Promise.resolve({ data: allDestinations }),
        ]);

        if (guidesRes.status === 'fulfilled' && guidesRes.value?.success && Array.isArray(guidesRes.value.data)) {
          setGuides(guidesRes.value.data);
        }
        if (staysRes.status === 'fulfilled' && staysRes.value?.success && Array.isArray(staysRes.value.data)) {
          setStays(staysRes.value.data);
        }
        if (actRes.status === 'fulfilled' && actRes.value?.success && Array.isArray(actRes.value.data)) {
          setActivities(actRes.value.data);
        }
        if (destRes.status === 'fulfilled' && destRes.value?.success && Array.isArray(destRes.value.data)) {
          setDestinations(destRes.value.data);
        }
      } catch (err) {
        console.warn('Could not fetch guides/stays:', err);
      }
    };
    loadExtraData();

    import('../api/rentalApi').then(module => {
      module.getRentals().then(res => {
        if (res?.success && Array.isArray(res.data)) setAllRentals(res.data);
      });
    }).catch(err => console.warn('Failed to load rentals', err));
  }, []);

  // Restore session from localStorage or backend if not currently in memory
  useEffect(() => {
    if (session) return;

    try {
      const saved = localStorage.getItem('discovery_active_trip');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.tripId === tripId || !tripId || (tripId && tripId.startsWith('trip_')))) {
          if (tripId && tripId.startsWith('trip_')) {
            parsed.tripId = tripId;
          }
          setSession(parsed);
          setActiveTripSession(parsed);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn('localStorage error:', e);
    }

    // Try fetching from backend if tripId looks like MongoDB ObjectId
    if (tripId && tripId.match(/^[0-9a-fA-F]{24}$/)) {
      getTripById(tripId)
        .then((res) => {
          if (res?.success && res.data) {
            const trip = res.data;
            const primaryDest = trip.destinations?.[0] || null;
            const reconstructed = {
              tripId: trip._id,
              title: trip.title,
              startingLocation: trip.startingLocation || { name: 'Starting Point', coordinates: null },
              destination: primaryDest,
              startDate: trip.startDate ? new Date(trip.startDate).toLocaleDateString() : '',
              endDate: trip.endDate ? new Date(trip.endDate).toLocaleDateString() : '',
              duration: trip.duration || '3 Days',
              travelers: trip.travelers || '2 Adults',
              transport: trip.transport || 'By Car',
              tripType: trip.tripType || ['Nature'],
              interests: trip.interests || ['Nature'],
              pace: trip.pace || 'Balanced',
              budget: trip.budget || 'Comfort',
              routeData: trip.routeData || { totalDistanceKm: 0, estimatedTime: '' },
              dayPlans: trip.generatedItinerary || [],
              status: 'Saved'
            };
            setSession(reconstructed);
            setActiveTripSession(reconstructed);
            setSaveStatus('SAVED');
          }
        })
        .catch((err) => {
          console.warn('Failed to load trip from API:', err);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [tripId, session, setActiveTripSession]);

  // Sync edit form with current session
  useEffect(() => {
    if (session) {
      setEditDuration(session.duration || `${session.dayPlans?.length || 3} Days`);
      setEditPace(session.pace || 'Balanced');
      setEditTransport(session.transport || 'By Car');
    }
  }, [session]);

  const dest = session?.destination;
  const dayPlans = session?.dayPlans || [];
  const startLoc = session?.startingLocation || { name: 'Delhi' };
  const destName = typeof dest === 'string' ? dest : (dest?.name || dest?.title || 'Uttarakhand');
  const startName = typeof startLoc === 'string' ? startLoc : (startLoc?.name || startLoc?.address || 'Delhi');

  // Calculate strict duration display
  const exactDurationText = useMemo(() => {
    if (dayPlans.length > 0) {
      return `${dayPlans.length} ${dayPlans.length === 1 ? 'Day' : 'Days'}`;
    }
    return session?.duration || '3 Days';
  }, [dayPlans, session]);

  // Auto-upgrade legacy dayPlans if they have artificial gateway detours (e.g. Haldwani Gateway / Corbett stay)
  const gatewayUpgradedRef = useRef(false);
  useEffect(() => {
    if (gatewayUpgradedRef.current) return;
    if (session?.__gatewayUpgraded) return;

    if (session && dest && Array.isArray(session.dayPlans) && session.dayPlans.length > 0) {
      const firstDay = session.dayPlans[0];
      const whereStr = typeof firstDay?.where === 'string' ? firstDay.where : (firstDay?.where?.name || '');
      const stayLocStr = typeof firstDay?.stay?.location === 'string' ? firstDay.stay.location : (firstDay?.stay?.location?.name || firstDay?.stay?.location?.address || '');
      const stayNameStr = typeof firstDay?.stay?.name === 'string' ? firstDay.stay.name : '';
      const destNameStr = (typeof dest === 'string' ? dest : (dest?.name || '')).toLowerCase();
      const isCorbettDest = destNameStr.includes('corbett') || destNameStr.includes('ramnagar');

      const hasLegacyGateway = whereStr.includes('Gateway') || 
                              stayLocStr.includes('Gateway') ||
                              (!isCorbettDest && stayNameStr.includes('Corbett'));

      if (hasLegacyGateway) {
        gatewayUpgradedRef.current = true;
        const upgradedPlans = generatePersonalizedTripPlan({
          startingLocation: session.startingLocation || { name: 'Delhi' },
          destination: dest,
          preferences: {
            duration: session.duration || `${session.dayPlans.length} Days`,
            pace: session.pace || 'Balanced',
            transport: session.transport || 'By Car',
            travelMode: session.transport || 'By Car',
            travelers: session.travelers || '2 Adults',
            tripType: session.tripType || ['Nature'],
            interests: session.interests || ['Nature'],
            budget: session.budget || 'Comfort'
          },
          routeData: session.routeData || {},
          allActivities,
          allSpiritual: [],
          allStays
        });
        const updated = { ...session, dayPlans: upgradedPlans, __gatewayUpgraded: true };
        setSession(updated);
        setActiveTripSession(updated);
        try {
          localStorage.setItem('discovery_active_trip', JSON.stringify(updated));
        } catch (e) {}
      }
    }
  }, [session?.tripId, dest]);

  // Handle bidirectional sync: when a marker is clicked on the map, scroll to the day card
  const handleSelectDayFromMap = (idx) => {
    setActiveDayIndex(idx);
    const cardEl = dayCardRefs.current[idx];
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Helper for availability badge
  const getAvailabilityState = (item) => {
    if (item?.availabilityStatus === 'AVAILABLE' || item?.status === 'ACTIVE' || item?.isVerified) {
      return { label: 'Available', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    }
    if (item?.availabilityStatus === 'UNAVAILABLE' || item?.status === 'INACTIVE') {
      return { label: 'Unavailable', className: 'bg-red-50 text-red-700 border-red-200' };
    }
    return { label: 'Inquire Availability', className: 'bg-slate-50 text-slate-700 border-slate-200' };
  };

  // Relevant stays for destination / district (Engine scored or fallback)
  const displayStays = useMemo(() => {
    if (engineRecs.stays && engineRecs.stays.length > 0) {
      return engineRecs.stays.map(r => ({
        ...r.item,
        score: r.score,
        reasons: r.reasons,
        distanceKm: r.distanceKm,
        budgetFit: r.budgetFit
      })).slice(0, 3);
    }
    if (!allStays || allStays.length === 0) return [];
    const district = dest?.district?.toLowerCase() || '';
    const destName = (dest?.name || '').toLowerCase();

    const matches = allStays.filter(s => {
      const sCity = (s.city || '').toLowerCase();
      const sName = (s.name || '').toLowerCase();
      const sDist = (s.district || '').toLowerCase();
      return (destName && (sCity.includes(destName) || sName.includes(destName))) ||
             (district && sDist.includes(district));
    });

    return (matches.length > 0 ? matches : allStays).slice(0, 3);
  }, [engineRecs.stays, allStays, dest]);

  // Relevant vehicle rentals
  const displayRentals = useMemo(() => {
    if (!allRentals || allRentals.length === 0) return [];
    const district = dest?.district?.toLowerCase() || '';
    const matches = allRentals.filter(r => {
      const rCity = typeof r.city === 'string' ? r.city.toLowerCase() : '';
      const rLoc = typeof r.location === 'string' ? r.location.toLowerCase() : (r.location?.name?.toLowerCase() || '');
      return district && (rCity.includes(district) || rLoc.includes(district));
    });
    return (matches.length > 0 ? matches : allRentals).slice(0, 3);
  }, [allRentals, dest]);

  // Relevant guides
  const displayGuides = useMemo(() => {
    if (engineRecs.guides && engineRecs.guides.length > 0) {
      return engineRecs.guides.map(r => ({
        ...r.item,
        score: r.score,
        reasons: r.reasons,
        confidence: r.confidence
      })).slice(0, 3);
    }
    const district = dest?.district?.toLowerCase() || '';
    const matches = (guides || []).filter(g => {
      const gLoc = typeof g.location === 'string' ? g.location.toLowerCase() : (g.location?.name?.toLowerCase() || '');
      const gDist = typeof g.district === 'string' ? g.district.toLowerCase() : '';
      return district && (gLoc.includes(district) || gDist.includes(district));
    });
    return (matches.length > 0 ? matches : guides).slice(0, 3);
  }, [engineRecs.guides, guides, dest]);

  // Phase 1 Engine Data Fetcher (Trip-context aware recommendations + budget)
  useEffect(() => {
    if (!session || !dest || !dayPlans || dayPlans.length === 0) return;

    const fetchEngineData = async () => {
      try {
        const activeDay = dayPlans[activeDayIndex] || dayPlans[0] || {};
        const currentLoc = {
          name: activeDay.where || dest.name,
          district: activeDay.district || dest.district,
          coordinates: dest.coordinates
        };

        const recsRes = await getRecommendations({
          dayNumber: activeDayIndex + 1,
          currentLocation: currentLoc,
          overnightLocation: {
            name: activeDay.stay?.name || dest.name,
            district: dest.district,
            coordinates: dest.coordinates
          },
          durationDays: dayPlans.length,
          pace: session.pace || 'Balanced',
          tripType: session.tripType || ['Nature'],
          interests: session.interests || [],
          budgetTier: session.budget || 'Balanced',
          travelersCount: parseInt(session.travelers) || 2
        }, ['stays', 'guides', 'activities']);

        if (recsRes?.success && recsRes.data) {
          setEngineRecs(recsRes.data);
        }

        const allSegments = dayPlans.flatMap(d => d.journeySegments || [d.transportSegment]).filter(Boolean);
        const stayIds = dayPlans.map(d => d.stay?.stayId || d.stay?._id).filter(Boolean);

        const bRes = await calculateBudget({
          durationDays: dayPlans.length,
          travelersCount: parseInt(session.travelers) || 2,
          budgetPreference: session.budget || 'Balanced',
          stayIds,
          transportSegments: allSegments,
          guideDays: dayPlans.filter(d => d.type === 'trek').length
        });

        if (bRes?.success && bRes.data) {
          setBudgetData(bRes.data);
        }
      } catch (err) {
        console.warn('Recommendation/Budget fetch issue:', err);
      }
    };

    fetchEngineData();
  }, [session, activeDayIndex, dest, dayPlans.length]);

  // Phase 2 AI Planner Data Fetcher
  const fetchAiPlan = async () => {
    if (!session || !dest) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const isSaved = Boolean(session._id || session.id || tripId);
      const res = await generateAiPlan({
        tripId: isSaved ? (session._id || session.id || tripId) : undefined,
        tripData: !isSaved ? {
          ...session,
          dayPlans,
          duration: exactDurationText
        } : undefined
      });

      if (res?.success && res.plan) {
        setAiPlan(res.plan);
        setAiMeta(res.meta);
      } else {
        setAiError(res?.message || 'AI reasoning unavailable');
      }
    } catch (err) {
      console.warn('AI reasoning fetch issue:', err);
      setAiError(err.message || 'AI reasoning unavailable');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiPlan();
  }, [session?._id, session?.id, tripId, dest?.name, dayPlans.length]);

  // Save Trip to MongoDB
  const handleSaveTrip = () => {
    if (!session || !dest) return;

    requireAuth(async () => {
      setSaveStatus('SAVING');
      setSaveMessage('');

      try {
        const destIds = [dest._id || dest.id].filter(Boolean);
        const title = session.title || `My ${dest.name} Adventure`;

        const payload = {
          title,
          destinations: destIds,
          startingLocation: session.startingLocation,
          duration: exactDurationText,
          travelers: session.travelers,
          transport: session.transport,
          tripType: session.tripType,
          interests: session.interests,
          pace: session.pace,
          budget: session.budget,
          status: 'Saved',
          routeData: session.routeData,
          generatedItinerary: session.dayPlans,
          notes: `${session.transport} · ${session.travelers} · ${exactDurationText} · Starting from ${startLoc.name}`
        };

        const res = await createTrip(payload);
        if (res?.success || res?.data) {
          setSaveStatus('SAVED');
          setSaveMessage('Trip saved to your profile!');
          const updated = { ...session, status: 'Saved' };
          setSession(updated);
          setActiveTripSession(updated);
          try {
            localStorage.setItem('discovery_active_trip', JSON.stringify(updated));
          } catch (e) {
            console.warn(e);
          }
        } else {
          setSaveStatus('ERROR');
          setSaveMessage('Could not save trip. Please try again.');
        }
      } catch (err) {
        console.error('Failed to save trip:', err);
        setSaveStatus('ERROR');
        setSaveMessage(err.response?.data?.message || 'Failed to save trip. Try again.');
      }
    });
  };

  // Update Trip when modified
  const handleUpdateTrip = async () => {
    if (!session || !dest) return;

    const newPreferences = {
      duration: editDuration,
      pace: editPace,
      transport: editTransport,
      travelMode: editTransport,
      travelers: session.travelers,
      tripType: session.tripType,
      interests: session.interests,
      budget: session.budget
    };

    const newDayPlans = generatePersonalizedTripPlan({
      startingLocation: session.startingLocation,
      destination: dest,
      preferences: newPreferences,
      routeData: session.routeData,
      allActivities,
      allSpiritual: [],
      allStays
    });

    const isAlreadySavedTrip = session.status === 'Saved' && tripId && tripId.match(/^[0-9a-fA-F]{24}$/);

    const updated = {
      ...session,
      duration: editDuration,
      pace: editPace,
      transport: editTransport,
      dayPlans: newDayPlans,
      status: isAlreadySavedTrip ? 'Saved' : 'Modified'
    };

    setSession(updated);
    setActiveTripSession(updated);
    setIsModifyOpen(false);
    
    try {
      localStorage.setItem('discovery_active_trip', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }

    if (isAlreadySavedTrip) {
      try {
        await updateTrip(session.tripId || tripId, {
          duration: editDuration,
          pace: editPace,
          transport: editTransport,
          generatedItinerary: newDayPlans,
          notes: `${editTransport} · ${session.travelers} · ${editDuration} · Starting from ${startLoc.name}`
        });
        setSaveStatus('SAVED');
        setSaveMessage('Saved trip updated in your profile!');
      } catch (err) {
        console.warn('Failed to update saved trip on server:', err);
      }
    } else {
      setSaveStatus('IDLE');
    }
  };

  if (loading) {
    return <TripLoadingState navbar={<Navbar />} />;
  }

  if (!session || !dest) {
    return <TripEmptyState navbar={<Navbar />} />;
  }

  // Budget display range
  const budgetRange = budgetData?.summary?.minCost && budgetData?.summary?.maxCost
    ? `₹${budgetData.summary.minCost.toLocaleString()} – ₹${budgetData.summary.maxCost.toLocaleString()}`
    : '₹18,000 – ₹24,000';

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans">
      <Navbar />

      {/* ── 1. TRIP HEADER ────────────────────────────────────────── */}
      <TripHeader
        session={session}
        dest={dest}
        destName={destName}
        startName={startName}
        exactDurationText={exactDurationText}
        saveStatus={saveStatus}
        onBack={() => navigate('/trip-planner')}
        onModify={() => setIsModifyOpen(true)}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onSaveTrip={handleSaveTrip}
      />

      {/* ── 2. TRIP AT A GLANCE ───────────────────────────────────── */}
      <TripAtAGlanceGrid
        startName={startName}
        destName={destName}
        exactDurationText={exactDurationText}
        travelers={session.travelers}
        transport={session.transport}
        budgetRange={budgetRange}
      />

      {/* ── ESCROW + OTP HANDSHAKE STATUS CARD ── */}
      <EscrowStatusBanner
        activeEscrowBooking={activeEscrowBooking}
        onOpenVoucher={() => setShowEscrowModal(true)}
      />

      {/* ── 3. DAY-BY-DAY JOURNEY (MAIN PRODUCT) ──────────────────── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 space-y-10">
        {saveMessage && (
          <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            saveStatus === 'SAVED' ? 'bg-green-50 text-forest-green border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {saveStatus === 'SAVED' ? <Check size={16} /> : <AlertCircle size={16} />}
            {saveMessage}
          </div>
        )}

        {/* Journey Section Title & Day Switcher Ribbon */}
        <TripDayRibbon
          dayPlans={dayPlans}
          activeDayIndex={activeDayIndex}
          onSelectDay={handleSelectDayFromMap}
        />

        {/* ── Mobile View Segmented Tab (<1024px) ── */}
        <TripMobileTabs mobileTab={mobileTab} setMobileTab={setMobileTab} />

        {/* Responsive Layout: Mobile Tabs / Desktop Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-20 sm:pb-0">
          
          {/* Left Column: Daily Day Cards */}
          <div className={`lg:col-span-7 space-y-6 ${mobileTab === 'itinerary' ? 'block' : 'hidden lg:block'}`}>
            {dayPlans.map((day, idx) => (
              <DayCard
                key={`day-${day.dayNumber}-${idx}`}
                cardRef={(el) => (dayCardRefs.current[idx] = el)}
                day={day}
                idx={idx}
                isActive={idx === activeDayIndex}
                onSelect={setActiveDayIndex}
                defaultStartLocation={startLoc?.name || (typeof startLoc === 'string' ? startLoc : 'Delhi')}
                defaultDestination={dest?.name || (typeof dest === 'string' ? dest : 'Uttarakhand')}
                fallbackTransport={session.transport}
                onBookStay={handleBookStay}
              />
            ))}
          </div>

          {/* Right Column: Interactive Map */}
          <TripMapSidebar
            mobileTab={mobileTab}
            session={session}
            activeDayIndex={activeDayIndex}
            dayPlansLength={dayPlans.length}
            onSelectDay={handleSelectDayFromMap}
            onResetDay={() => setActiveDayIndex(0)}
          />
        </div>

        {/* ── 4. TRIP BUDGET (AFTER ITINERARY) ───────────────────────── */}
        <div>
          <div className="mb-4">
            <h2 className="text-2xl font-black text-slate-900 font-display tracking-tight">
              TRIP BUDGET
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Deterministic estimate based on verified lodging, transport rates, and selected activities
            </p>
          </div>
          <BudgetBreakdownCard 
            budgetData={budgetData} 
            budgetPreference={session.budget || 'Balanced'} 
          />
        </div>

        {/* ── 5. OPTIONAL RECOMMENDATIONS ───────────────────────────── */}
        <OptionalRecommendationsSection
          dest={dest}
          destName={destName}
          displayStays={displayStays}
          displayGuides={displayGuides}
        />

        {/* ── 6. SAFETY / ADVISORIES ─────────────────────────────────── */}
        <div className="pt-4 border-t border-slate-200">
          <WorkspaceAdvisories
            destination={
              session?.destination ||
              (Array.isArray(session?.destinations) && session.destinations[0]) ||
              (allDestinations && allDestinations.length > 0 ? allDestinations[0] : null)
            }
            tripContext={session}
          />
        </div>

      </div>

      {/* ── Modals ───────────────────────────────────────────────── */}
      <ModifyTripModal
        isOpen={isModifyOpen}
        onClose={() => setIsModifyOpen(false)}
        editDuration={editDuration}
        setEditDuration={setEditDuration}
        editPace={editPace}
        setEditPace={setEditPace}
        editTransport={editTransport}
        setEditTransport={setEditTransport}
        onUpdateTrip={handleUpdateTrip}
      />

      <BookingModal
        isOpen={bookingModalState.isOpen}
        onClose={() => setBookingModalState(prev => ({ ...prev, isOpen: false }))}
        item={bookingModalState.item}
        defaultStartDate={bookingModalState.defaultStartDate}
        defaultEndDate={bookingModalState.defaultEndDate}
        tripId={tripId}
      />

      {/* Escrow OTP Voucher Modal */}
      <EscrowOtpModal
        booking={activeEscrowBooking}
        isOpen={showEscrowModal}
        onClose={() => setShowEscrowModal(false)}
        onVerified={(updated) => setActiveEscrowBooking({ ...activeEscrowBooking, ...updated })}
      />

      {/* Floating Safety & SOS Grid Bottom Sheet (Winning Safety Feature) */}
      <FloatingSosBottomSheet />
    </div>
  );
}
