import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, Link, useSearchParams, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useMapStore } from '../store/mapStore';
import { getDestinations } from '../api/destinationApi';
import { getSpiritualPlaces } from '../api/spiritualApi';
import { getStays } from '../api/stayApi';
import { getActivities } from '../api/activityApi';
import { detectBrowserLocation, POPULAR_START_HUBS } from '../utils/geoHelpers';
import { generatePersonalizedTripPlan } from '../utils/itineraryGenerator';
import { fetchOSRMRoute } from '../utils/routeHelpers';
import { extractEntitiesFromText } from '../utils/entityExtractor';
import {
  MapPin, Calendar, Clock, Car, Users, Sparkles, Check,
  AlertCircle, RotateCcw, Navigation, Loader2, ArrowRight,
  Mountain, Landmark, Trees, Coffee, Flame, Wallet, ShieldCheck, Lock,
  Bike, Sun, Moon, Sunset, Send, Bot, Map, FileText, PenLine
} from 'lucide-react';
import {
  API_BASE,
  normaliseEntity,
  QUICK_SUGGESTIONS,
  buildFallbackResponse,
  inferSuggestions,
} from '../components/planner/tripPlannerHelpers';
import {
  ChatMessage,
  WorkspacePanel,
  ItineraryResult,
} from '../components/planner/TripPlannerViews';

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function TripPlanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const stateOrigin = location?.state?.origin;
  const stateDest = location?.state?.destination;
  const destinationParam = searchParams.get('destination') || searchParams.get('dest') || stateDest || '';
  const originParam = searchParams.get('origin') || searchParams.get('start') || stateOrigin || '';
  const queryParam = searchParams.get('query') || destinationParam || '';
  const rentalNameParam = searchParams.get('rental_name') || searchParams.get('rentalName');
  const rentalLocationParam = searchParams.get('location') || searchParams.get('city');
  const rentalPriceParam = searchParams.get('price');
  const rentalTypeParam = searchParams.get('type') || 'Bike';

  // ── Data store ────────────────────────────────────────────────────────────
  const {
    allDestinations, allSpiritual, allActivities, allStays,
    setDestinations, setSpiritual, setStays, setActivities, setActiveTripSession,
  } = useMapStore();

  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (allDestinations.length > 0 && allStays.length > 0 && allActivities.length > 0) {
      setLoadingData(false);
      return;
    }
    const load = async () => {
      setLoadingData(true);
      try {
        const [destRes, spirRes, stayRes, actRes] = await Promise.allSettled([
          allDestinations.length === 0 ? getDestinations() : Promise.resolve(null),
          allSpiritual.length === 0 ? getSpiritualPlaces() : Promise.resolve(null),
          allStays.length === 0 ? getStays() : Promise.resolve(null),
          allActivities.length === 0 ? getActivities() : Promise.resolve(null),
        ]);
        if (destRes.status === 'fulfilled' && destRes.value) {
          const arr = destRes.value?.data || destRes.value || [];
          if (Array.isArray(arr)) setDestinations(arr.map(d => normaliseEntity(d, 'destination')));
        }
        if (spirRes.status === 'fulfilled' && spirRes.value) {
          const arr = spirRes.value?.data || spirRes.value || [];
          if (Array.isArray(arr)) setSpiritual(arr.map(s => normaliseEntity(s, 'spiritual')));
        }
        if (stayRes.status === 'fulfilled' && stayRes.value) {
          const arr = stayRes.value?.data || stayRes.value || [];
          if (Array.isArray(arr)) setStays(arr.map(st => normaliseEntity(st, 'stay')));
        }
        if (actRes.status === 'fulfilled' && actRes.value) {
          const arr = actRes.value?.data || actRes.value || [];
          if (Array.isArray(arr)) setActivities(arr.map(a => normaliseEntity(a, 'activity')));
        }
      } catch (err) {
        console.error('Dataset load failed:', err);
      } finally {
        setLoadingData(false);
      }
    };
    load();
  }, [allDestinations.length, allSpiritual.length, allStays.length, allActivities.length, setDestinations, setSpiritual, setStays, setActivities]);

  const searchableDestinations = useMemo(
    () => [...allDestinations, ...allSpiritual],
    [allDestinations, allSpiritual]
  );

  // ── Trip Brief state (right-panel workspace) ──────────────────────────────
  const [tripBrief, setTripBrief] = useState({
    destination: destinationParam || null,
    _destinationObj: null,
    durationDays: null,
    numDays: null,
    budget: null,
    travelers: null,
    transport: rentalNameParam
      ? rentalTypeParam?.toLowerCase().includes('car') ? 'Car' : 'Bike'
      : null,
    vibes: [],
    startingLocation: {
      name: rentalLocationParam ? `${rentalLocationParam}, Uttarakhand` : 'Dehradun, Uttarakhand',
      coordinates: [30.3165, 78.0322],
    },
    pace: 'Balanced',
  });

  // Sync destination from URL params once data loads
  useEffect(() => {
    if (!destinationParam || searchableDestinations.length === 0) return;
    const matched = searchableDestinations.find(d =>
      (d.name && d.name.toLowerCase().includes(destinationParam.toLowerCase())) ||
      (d.title && d.title.toLowerCase().includes(destinationParam.toLowerCase())) ||
      (d.slug && d.slug.toLowerCase().includes(destinationParam.toLowerCase()))
    );
    const nextDestName = matched ? (matched.name || matched.title) : destinationParam;
    setTripBrief(prev => {
      if (prev.destination === nextDestName && prev._destinationObj === (matched || null)) {
        return prev;
      }
      return {
        ...prev,
        destination: nextDestName,
        _destinationObj: matched || null,
      };
    });
  }, [destinationParam, searchableDestinations]);

  // ── Chat state ────────────────────────────────────────────────────────────
  const welcomeContent = rentalNameParam
    ? `**Namaste! Trip Concierge here.**\n\nI see you have selected **${rentalNameParam}** from **${rentalLocationParam || 'Uttarakhand'}** as your ride! Let us build the perfect trip around it.\n\nTell me: **Where do you want to ride to?** And how many days are you planning?`
    : `**Namaste! Welcome to AI Trip Concierge.**\n\nMain aapka personal Himalayan travel assistant hoon. Bas ek line mein batao:\n\n**"Mujhe Kedarnath jana hai, 5 din, 2 log, Rs 15,000 budget"**\n\nAur main complete day-by-day itinerary, stays, budget breakdown sab plan kar dunga!`;

  const welcomeSuggestions = rentalNameParam
    ? [`${rentalNameParam} ke saath Rishikesh trip`, 'Destination suggest karo Uttarakhand mein']
    : ['Kedarnath 5-day trip Rs 15,000 mein', 'Rishikesh adventure + rafting 3 din', 'Auli snow trek couple ke liye', 'Nainital family trip budget mein'];

  const [messages, setMessages] = useState([{
    id: 'welcome', role: 'assistant', content: welcomeContent, suggestions: welcomeSuggestions,
  }]);
  const [chatInput, setChatInput] = useState(queryParam || '');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionId] = useState(() => `planner_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const abortRef = useRef(null);
  const messagesEndRef = useRef(null);
  const budgetRequestIdRef = useRef(0);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [showItinerary, setShowItinerary] = useState(false);
  const [generatedItinerary, setGeneratedItinerary] = useState(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [planningError, setPlanningError] = useState('');
  const [showMobileWorkspace, setShowMobileWorkspace] = useState(false);
  const [highlightWorkspace, setHighlightWorkspace] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Auto-fire initial query from URL
  useEffect(() => {
    if (queryParam && messages.length === 1) {
      const t = setTimeout(() => sendChatMessage(queryParam), 800);
      return () => clearTimeout(t);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Server Budget Calculation (Powered by BudgetEngine.js) ────────────────
  const [serverBudget, setServerBudget] = useState(null);

  useEffect(() => {
    const days = tripBrief.durationDays || tripBrief.numDays;
    const travelers = tripBrief.travelers;

    // Trigger ONLY when required calculation parameters exist
    if (!days || !travelers) {
      setServerBudget(null);
      return;
    }

    const currentReqId = ++budgetRequestIdRef.current;

    const fetchBudget = async () => {
      try {
        const res = await fetch(`${API_BASE}/budget/calculate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            durationDays: Number(days),
            travelersCount: Number(travelers),
            targetBudgetAmount: tripBrief.budget ? Number(tripBrief.budget) : undefined,
            budgetPreference: tripBrief.budget ? (tripBrief.budget < 8000 ? 'Budget' : tripBrief.budget > 25000 ? 'Luxury' : 'Balanced') : 'Balanced'
          })
        });
        if (res.ok) {
          const data = await res.json();
          // Latest-request-wins protection against out-of-order async race conditions
          if (currentReqId === budgetRequestIdRef.current && data.success && data.data) {
            setServerBudget(data.data);
          }
        }
      } catch (err) {
        console.warn('[TripPlanner] Budget API warning:', err);
      }
    };

    fetchBudget();
  }, [tripBrief.durationDays, tripBrief.numDays, tripBrief.travelers, tripBrief.budget, tripBrief.transport]);

  // ── Merge entities into tripBrief ─────────────────────────────────────────
  const mergeEntities = useCallback((input) => {
    let extracted = typeof input === 'string' ? extractEntitiesFromText(input) : (input || {});
    if (!extracted || Object.keys(extracted).length === 0) return;
    setTripBrief(prev => {
      const next = { ...prev };
      const d = extracted.destination;
      const days = extracted.durationDays || extracted.duration || extracted.numDays;
      const b = extracted.budget || extracted.budgetAmount;
      const t = extracted.travelers;
      const tr = extracted.transport;
      const o = extracted.origin;

      if (d) next.destination = d;
      if (days) {
        next.durationDays = Number(days);
        next.numDays = Number(days);
      }
      if (b) next.budget = Number(b);
      if (t) next.travelers = Number(t);
      if (tr) next.transport = tr;
      if (o) {
        next.startingLocation = {
          name: o.includes(',') ? o : `${o}, India`,
          coordinates: prev.startingLocation?.coordinates || [30.3165, 78.0322]
        };
      }
      if (extracted.vibes?.length > 0) next.vibes = extracted.vibes;
      return next;
    });
    setHighlightWorkspace(true);
    setTimeout(() => setHighlightWorkspace(false), 1400);
  }, []);

  // ── Send chat message ─────────────────────────────────────────────────────
  const sendChatMessage = useCallback(async (textOverride) => {
    const clean = (textOverride !== undefined ? textOverride : chatInput).trim();
    if (!clean || isChatLoading) return;

    setChatInput('');
    setIsChatLoading(true);
    setIsStreaming(true);
    mergeEntities(clean);

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: clean };
    const streamId = `a-${Date.now()}`;
    const streamMsg = { id: streamId, role: 'assistant', content: '', isStreaming: true };
    setMessages(prev => [...prev, userMsg, streamMsg]);

    let fullContent = '';
    let agentName = 'Trip Concierge';
    let suggestions = [];

    try {
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      const response = await fetch(`${API_BASE}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ message: clean, sessionId, context: 'trip_planner', tripBrief }),
        signal: abortRef.current.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.trim() || line.startsWith('event: ')) continue;
          if (line.startsWith('data: ')) {
            const raw = line.slice(6).trim();
            if (raw === '[DONE]') break;
            try {
              const parsed = JSON.parse(raw);
              const chunk = parsed.token || parsed.delta || parsed.text || '';
              if (chunk) {
                fullContent += chunk;
                setMessages(prev => prev.map(m => m.id === streamId ? { ...m, content: fullContent } : m));
              }
              if (parsed.message && typeof parsed.message === 'string') {
                fullContent = parsed.message;
                setMessages(prev => prev.map(m => m.id === streamId ? { ...m, content: fullContent } : m));
              }
              if (parsed.agent) {
                agentName = parsed.agent;
                setMessages(prev => prev.map(m => m.id === streamId ? { ...m, agent: agentName } : m));
              }
              if (parsed.thought && typeof parsed.thought === 'string') {
                setMessages(prev => prev.map(m => m.id === streamId ? { ...m, thought: parsed.thought } : m));
              }
              if (parsed.suggestions && Array.isArray(parsed.suggestions)) {
                suggestions = parsed.suggestions;
              }
              if (parsed.entities) mergeEntities(parsed.entities);
              if (parsed.prefill) mergeEntities(parsed.prefill);
              if (parsed.data?.entities) mergeEntities(parsed.data.entities);
              if (parsed.data?.prefill) mergeEntities(parsed.data.prefill);
              if (parsed.response?.entities) mergeEntities(parsed.response.entities);
              if (parsed.response?.prefill) mergeEntities(parsed.response.prefill);
              if (parsed.action === 'PREFILL_TRIP_PLANNER' && parsed.data) mergeEntities(parsed.data);
            } catch {
              fullContent += raw;
              setMessages(prev => prev.map(m => m.id === streamId ? { ...m, content: fullContent } : m));
            }
          }
        }
      }

      const finalSuggestions = suggestions.length > 0 ? suggestions : inferSuggestions(tripBrief);
      const effectiveContent = fullContent.trim() || buildFallbackResponse(clean, tripBrief).content;
      setMessages(prev => prev.map(m =>
        m.id === streamId ? { ...m, content: effectiveContent, isStreaming: false, agent: agentName, suggestions: finalSuggestions } : m
      ));
    } catch (err) {
      if (err.name === 'AbortError') {
        setMessages(prev => prev.filter(m => m.id !== streamId));
      } else {
        const fallback = buildFallbackResponse(clean, tripBrief);
        const resolvedContent = fullContent.trim() || fallback.content;
        const resolvedSuggestions = suggestions.length > 0 ? suggestions : fallback.suggestions;
        setMessages(prev => prev.map(m =>
          m.id === streamId ? { ...m, content: resolvedContent, isStreaming: false, agent: agentName || 'Trip Concierge', suggestions: resolvedSuggestions } : m
        ));
      }
    } finally {
      setIsChatLoading(false);
      setIsStreaming(false);
    }
  }, [chatInput, isChatLoading, sessionId, tripBrief, mergeEntities]);

  // ── Trip Brief computed fields ─────────────────────────────────────────────
  const briefFields = [
    { key: 'destination', label: 'Destination', value: tripBrief.destination },
    { key: 'durationDays', label: 'Duration', value: (tripBrief.durationDays || tripBrief.numDays) ? `${tripBrief.durationDays || tripBrief.numDays} Days` : null },
    { key: 'budget', label: 'Budget', value: tripBrief.budget ? `Rs ${tripBrief.budget.toLocaleString('en-IN')}` : null },
    { key: 'travelers', label: 'Travelers', value: tripBrief.travelers ? `${tripBrief.travelers} People` : null },
    { key: 'transport', label: 'Transport', value: tripBrief.transport },
  ];
  const filledCount = briefFields.filter(f => !!f.value).length;
  const canGenerate = filledCount >= 2;

  const budgetBreakdown = useMemo(() => {
    const days = tripBrief.durationDays || tripBrief.numDays;
    if (!days || !tripBrief.travelers) return null;
    if (serverBudget) {
      const summary = serverBudget.summary || {};
      const bd = serverBudget.breakdown || {};
      const total = summary.totalEstimatedCost || summary.maxCost || 0;
      const stayTotal = bd.stay ? (bd.stay.knownCost + bd.stay.estimatedCost) : 0;
      const transTotal = bd.transport ? (bd.transport.knownCost + bd.transport.estimatedCost) : 0;
      const foodTotal = bd.food ? bd.food.estimatedCost : 0;
      const actTotal = bd.guide ? bd.guide.estimatedCost : 0;
      const travelers = Math.max(1, tripBrief.travelers);
      return {
        total,
        stayTotal,
        transTotal,
        foodTotal,
        actTotal,
        perPerson: Math.round(total / travelers),
        summary,
        breakdown: bd,
        assumptions: serverBudget.assumptions || []
      };
    }
    return null;
  }, [tripBrief.durationDays, tripBrief.numDays, tripBrief.travelers, tripBrief.budget, serverBudget]);

  // ── Generate itinerary ────────────────────────────────────────────────────
  const handleGenerate = async () => {
    setPlanningError('');
    setIsPlanning(true);
    try {
      const destName = tripBrief.destination || 'Chopta';
      const primaryDest = tripBrief._destinationObj ||
        searchableDestinations.find(d =>
          d.name?.toLowerCase().includes(destName.toLowerCase()) ||
          d.title?.toLowerCase().includes(destName.toLowerCase())
        ) ||
        { name: destName, district: 'Uttarakhand', coordinates: [30.4854, 79.1869] };

      let routeData = { totalDistanceKm: 240, estimatedTime: '6h 30m', geometry: null, legs: [] };
      if (tripBrief.startingLocation.coordinates && primaryDest.coordinates) {
        try {
          routeData = await fetchOSRMRoute([
            { coordinates: tripBrief.startingLocation.coordinates, name: tripBrief.startingLocation.name },
            { coordinates: primaryDest.coordinates, name: primaryDest.name || primaryDest.title },
          ]);
        } catch (e) {
          console.warn('OSRM fallback:', e);
        }
      }

      const numDays = tripBrief.numDays || 5;
      const budget = tripBrief.budget || 15000;
      const travelers = tripBrief.travelers || 2;
      const transport = tripBrief.transport || 'Car';
      const vibes = tripBrief.vibes.length > 0 ? tripBrief.vibes : ['Adventure', 'Peaceful'];

      const preferences = {
        duration: `${numDays} Days`,
        pace: tripBrief.pace,
        travelMode: `By ${transport}`,
        transport: `By ${transport}`,
        travelers: `${travelers} Travelers`,
        tripType: vibes,
        budget: budget < 10000 ? 'Budget' : budget > 25000 ? 'Premium' : 'Comfort',
      };

      const dayPlans = generatePersonalizedTripPlan({
        startingLocation: tripBrief.startingLocation,
        destination: primaryDest,
        preferences,
        routeData,
        allActivities,
        allSpiritual,
        allStays,
      });

      const tripId = `trip_${Date.now()}`;
      const tripSession = {
        tripId,
        title: `My ${primaryDest.name || primaryDest.title} Journey`,
        startingLocation: tripBrief.startingLocation,
        destination: primaryDest,
        duration: `${numDays} Days`,
        travelers: `${travelers} Travelers`,
        transport: `By ${transport}`,
        tripType: vibes,
        pace: tripBrief.pace,
        budget: preferences.budget,
        routeData,
        dayPlans,
        budgetBreakdown: budgetBreakdown || (serverBudget ? {
          total: serverBudget.summary?.totalEstimatedCost || 0,
          perPerson: Math.round((serverBudget.summary?.totalEstimatedCost || 0) / Math.max(1, travelers)),
          summary: serverBudget.summary || {},
          breakdown: serverBudget.breakdown || {}
        } : null),
        status: 'Planning',
      };

      setActiveTripSession(tripSession);
      try { localStorage.setItem('discovery_active_trip', JSON.stringify(tripSession)); } catch {}
      setGeneratedItinerary(tripSession);
      setShowItinerary(true);
    } catch (err) {
      console.error('Generate error:', err);
      setPlanningError('Could not generate itinerary. Please try again.');
    } finally {
      setIsPlanning(false);
    }
  };

  // ── Inline field editor ───────────────────────────────────────────────────
  const saveEditField = (key) => {
    const v = editValue.trim();
    if (!v) { setEditingField(null); return; }
    setTripBrief(prev => {
      const next = { ...prev };
      if (key === 'numDays') next.numDays = parseInt(v) || prev.numDays;
      else if (key === 'budget') {
        let parsed = v.replace(/[^0-9k]/gi, '');
        if (parsed.toLowerCase().endsWith('k')) parsed = parsed.slice(0, -1) + '000';
        next.budget = parseInt(parsed) || prev.budget;
      }
      else if (key === 'travelers') next.travelers = parseInt(v) || prev.travelers;
      else next[key] = v;
      return next;
    });
    setEditingField(null);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar />

      {/* ── ITINERARY RESULT VIEW ── */}
      {showItinerary && generatedItinerary ? (
        <ItineraryResult
          itinerary={generatedItinerary}
          onBack={() => setShowItinerary(false)}
          onNavigate={navigate}
        />
      ) : (
        /* ── CONCIERGE WORKSPACE ── */
        <div className="flex-grow flex flex-col overflow-hidden">

          {/* Top bar */}
          <div className="border-b border-stone-200 bg-white px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#0f3d2e] flex items-center justify-center shrink-0">
                <Bot size={17} className="text-emerald-300" />
              </div>
              <div>
                <h1 className="text-sm font-black text-stone-900 leading-tight">Trip Planner</h1>
                <p className="text-[10px] text-stone-500 font-medium hidden sm:block">
                  Uttarakhand Itinerary &amp; Budget Planner
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMobileWorkspace(v => !v)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold whitespace-nowrap"
              >
                <FileText size={13} />
                Trip Brief
                {filledCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#0f3d2e] text-white text-[9px] font-black flex items-center justify-center">
                    {filledCount}
                  </span>
                )}
              </button>

              {canGenerate && (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isPlanning}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f3d2e] hover:bg-[#144c3a] text-white text-xs font-bold shadow-md transition-all disabled:opacity-70 whitespace-nowrap"
                >
                  {isPlanning
                    ? <Loader2 size={13} className="animate-spin" />
                    : <Sparkles size={13} className="text-emerald-300" />}
                  <span className="hidden sm:inline">{isPlanning ? 'Generating...' : 'Generate Itinerary'}</span>
                  <span className="sm:hidden">{isPlanning ? '...' : 'Generate'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile workspace drawer */}
          {showMobileWorkspace && (
            <div className="lg:hidden border-b border-stone-200 bg-white shadow-sm animate-in slide-in-from-top-2 duration-200 max-h-[60vh] overflow-y-auto">
              <WorkspacePanel
                tripBrief={tripBrief}
                setTripBrief={setTripBrief}
                briefFields={briefFields}
                filledCount={filledCount}
                budgetBreakdown={budgetBreakdown}
                canGenerate={canGenerate}
                isPlanning={isPlanning}
                onGenerate={handleGenerate}
                planningError={planningError}
                editingField={editingField}
                setEditingField={setEditingField}
                editValue={editValue}
                setEditValue={setEditValue}
                saveEditField={saveEditField}
                highlight={highlightWorkspace}
                rentalNameParam={rentalNameParam}
                rentalLocationParam={rentalLocationParam}
                rentalPriceParam={rentalPriceParam}
                compact
              />
            </div>
          )}

          {/* 2-panel layout */}
          <div className="flex-grow flex overflow-hidden" style={{ height: 'calc(100dvh - 120px)' }}>

            {/* ── LEFT: Chat panel ── */}
            <div className="flex flex-col flex-1 lg:w-[60%] lg:max-w-[60%] border-r border-stone-200 overflow-hidden">

              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
                {messages.map(msg => (
                  <ChatMessage key={msg.id} msg={msg} onSuggestion={sendChatMessage} />
                ))}
                {isStreaming && messages[messages.length - 1]?.isStreaming && (
                  <div className="flex items-center gap-2 pl-11 text-stone-400 text-xs">
                    <span className="flex gap-1">
                      {[0, 150, 300].map(delay => (
                        <span
                          key={delay}
                          className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </span>
                    <span className="truncate max-w-xs sm:max-w-md">{messages[messages.length - 1]?.thought || 'Thinking...'}</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick suggestion chips (only on first view) */}
              {messages.length <= 2 && (
                <div className="px-4 sm:px-5 pb-2 flex flex-wrap gap-2 overflow-x-auto">
                  {QUICK_SUGGESTIONS.slice(0, 4).map(s => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => sendChatMessage(s.query)}
                      className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-all whitespace-nowrap shrink-0"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Input bar */}
              <div className="border-t border-stone-200 bg-white px-4 py-3">
                {planningError && (
                  <div className="mb-2 flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
                    <AlertCircle size={13} className="shrink-0" />
                    {planningError}
                  </div>
                )}
                <form
                  onSubmit={e => { e.preventDefault(); sendChatMessage(); }}
                  className="flex items-end gap-2"
                >
                  <textarea
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
                    }}
                    rows={1}
                    placeholder="Bolo... 'Kedarnath 5 din, 2 log, Rs 15,000 mein plan karo'"
                    className="flex-1 resize-none rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0f3d2e]/30 focus:border-[#0f3d2e] leading-relaxed max-h-32 overflow-y-auto transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isChatLoading}
                    className="w-11 h-11 rounded-2xl bg-[#0f3d2e] hover:bg-[#144c3a] text-white flex items-center justify-center shrink-0 shadow-md transition-all disabled:opacity-50"
                  >
                    {isChatLoading
                      ? <Loader2 size={16} className="animate-spin" />
                      : <Send size={16} />}
                  </button>
                </form>
                <p className="text-[10px] text-stone-400 mt-1.5 text-center">
                  Hindi, Hinglish, ya English — sab samajhta hoon! 
                </p>
              </div>
            </div>

            {/* ── RIGHT: Workspace panel (desktop only) ── */}
            <div className="hidden lg:flex lg:flex-col lg:w-[40%] overflow-y-auto bg-white">
              <WorkspacePanel
                tripBrief={tripBrief}
                setTripBrief={setTripBrief}
                briefFields={briefFields}
                filledCount={filledCount}
                budgetBreakdown={budgetBreakdown}
                canGenerate={canGenerate}
                isPlanning={isPlanning}
                onGenerate={handleGenerate}
                planningError={planningError}
                editingField={editingField}
                setEditingField={setEditingField}
                editValue={editValue}
                setEditValue={setEditValue}
                saveEditField={saveEditField}
                highlight={highlightWorkspace}
                rentalNameParam={rentalNameParam}
                rentalLocationParam={rentalLocationParam}
                rentalPriceParam={rentalPriceParam}
                compact={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
