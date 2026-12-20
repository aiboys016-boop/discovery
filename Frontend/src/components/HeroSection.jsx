import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  MapPin, ArrowRight, Sparkles, 
  ChevronLeft, ChevronRight, Mic,
  Compass, Calendar, ShieldCheck, Smartphone, Mountain
} from 'lucide-react';
import { getDestinations } from '../api/destinationApi';
import { startAudioRecording, stopAudioRecording, sendAudioToVoiceBridge } from '../utils/audioRecorder.js';
import {
  DYNAMIC_OCCASION_SLIDES,
  CURATED_CATEGORIES,
  CURATED_EXPERIENCES,
  JOURNEY_STEPS
} from './home/heroSectionData';

// Curated Experience Card (Matches screenshot layout)
function CuratedExperienceCard({ item, isLarge = false }) {
  return (
    <Link
      to={item.link}
      className={`group relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 block bg-stone-900 border border-stone-200/60 ${
        isLarge ? 'h-64 sm:h-80 md:h-84' : 'h-56 sm:h-64 md:h-72'
      }`}
    >
      {/* High-res authentic destination photography */}
      <img
        src={item.src}
        alt={item.title}
        onError={(e) => {
          if (item.fallbackSrc && e.currentTarget.src !== item.fallbackSrc) {
            e.currentTarget.src = item.fallbackSrc;
          }
        }}
        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
      />

      {/* Cinematic Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />

      {/* Card Content at Bottom Left */}
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 z-10">
        <span className={`inline-block text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-md mb-1.5 shadow-xs ${item.badgeBg}`}>
          {item.badge}
        </span>
        <h3 className="text-base sm:text-xl font-black text-white tracking-tight leading-snug drop-shadow-sm group-hover:text-emerald-200 transition-colors">
          {item.title}
        </h3>
        {item.subtitle && (
          <p className="text-[11px] sm:text-xs text-stone-200/90 font-medium mt-0.5 line-clamp-2 drop-shadow-xs max-w-md">
            {item.subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}

// "View All Destinations" Navigation Card
function ViewAllCard() {
  return (
    <Link
      to="/explore"
      className="group relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 bg-stone-100 hover:bg-stone-200/80 border border-stone-200/90 flex flex-col items-center justify-center p-6 text-center h-56 sm:h-64 md:h-72"
    >
      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-stone-200/80 group-hover:bg-[#0f3d2e] group-hover:text-white flex items-center justify-center text-stone-800 transition-all duration-300 mb-2.5 shadow-xs">
        <ArrowRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
      </div>
      <span className="text-sm sm:text-base font-bold text-stone-900 group-hover:text-emerald-950 transition-colors">
        View All Destinations
      </span>
    </Link>
  );
}

// 5-Step Interconnected Roadmap Section (Matches screenshot)
function SeamlessJourneysSection() {
  return (
    <div className="w-full max-w-5xl mx-auto mt-16 sm:mt-24 mb-6 text-center">
      {/* Header */}
      <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
        Seamless Journeys
      </h2>
      <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1 max-w-lg mx-auto">
        From inspiration to destination, we curate every step of your Himalayan adventure.
      </p>

      {/* 5 Interconnected Steps */}
      <div className="relative mt-10 sm:mt-14">
        {/* Horizontal Connecting Line across step icons on desktop */}
        <div className="hidden md:block absolute top-7 left-14 right-14 h-0.5 bg-stone-200 -z-0" />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 sm:gap-4 relative z-10">
          {JOURNEY_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="flex flex-col items-center text-center group">
                {/* Step Circle Badge */}
                <div
                  className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm ${
                    step.isHighlighted
                      ? 'bg-[#0f3d2e] text-emerald-300 shadow-emerald-950/20'
                      : 'bg-white border border-stone-200 text-stone-700 hover:border-emerald-600 hover:text-emerald-700'
                  }`}
                >
                  <Icon size={22} strokeWidth={1.8} />
                </div>

                {/* Step Title */}
                <h4 className="text-xs sm:text-sm font-bold text-stone-900 mt-2.5 sm:mt-3">
                  {step.title}
                </h4>

                {/* Step Subtitle */}
                <p className="text-[11px] sm:text-xs text-stone-500 font-normal leading-relaxed mt-1 max-w-[140px]">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const navigate = useNavigate();

  // Dynamic slides with occasion intelligence
  const [slides, setSlides] = useState(DYNAMIC_OCCASION_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // AI Trip Concierge State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const voiceRecognitionRef = useRef(null);

  // Curated Experiences Category Filter State
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredExperiences = useMemo(() => {
    if (activeCategory === 'All') return CURATED_EXPERIENCES;
    return CURATED_EXPERIENCES.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  // Determine current occasion / time of day banner
  const timeBasedOccasion = useMemo(() => {
    const currentHour = new Date().getHours();
    if (currentHour >= 5 && currentHour < 11) {
      return { title: 'Morning Darshan & Sunrise Aarti', tag: 'Dawn in Devbhoomi' };
    }
    if (currentHour >= 11 && currentHour < 16) {
      return { title: 'Alpine Bugyals & Glacial Treks', tag: 'Daylight Expeditions' };
    }
    if (currentHour >= 16 && currentHour < 20) {
      return { title: 'Golden Hour Alpenglow & Lake Ghats', tag: 'Sunset Spotlight' };
    }
    return { title: 'Himalayan Stargazing & Sacred Shrines', tag: 'Night Sky Panorama' };
  }, []);

  // Fetch real images from database on mount and merge with occasion slides
  useEffect(() => {
    let isMounted = true;
    const fetchDbImages = async () => {
      try {
        const res = await getDestinations();
        const data = res?.data || (Array.isArray(res) ? res : []);
        if (data && data.length > 0 && isMounted) {
          const extractImg = (dest, fallback) => {
            if (!dest) return fallback;
            const img = dest.coverImage?.url || dest.coverImage || dest.gallery?.[0]?.url || dest.gallery?.[0] || dest.images?.[0]?.url || dest.images?.[0];
            return typeof img === 'string' && img.length > 5 && !img.includes('placeholder') ? img : fallback;
          };

          const merged = DYNAMIC_OCCASION_SLIDES.map(slide => {
            const found = data.find(d => 
              d.slug === slide.slug || 
              d.name?.toLowerCase().includes(slide.slug.replace(/-/g, ' ')) ||
              d.slug?.includes(slide.slug)
            );
            return {
              ...slide,
              src: extractImg(found, slide.src),
              altitude: found?.altitude ? `${found.altitude}m` : slide.altitude
            };
          });

          setSlides(merged);
        }
      } catch (e) {
        console.warn('Using authentic verified local assets for hero slideshow', e);
      }
    };

    fetchDbImages();
    return () => { isMounted = false; };
  }, []);

  // 4.5-Second smooth auto-rotation
  useEffect(() => {
    if (isPaused) return;
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);

    return () => clearTimeout(timer);
  }, [currentIndex, slides.length, isPaused]);

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  // Toggle Voice Search for AI Concierge
  const toggleVoiceSearch = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isListeningVoice) {
      setIsListeningVoice(false);
      if (voiceRecognitionRef.current) {
        try { voiceRecognitionRef.current.abort(); } catch (_) {}
        voiceRecognitionRef.current = null;
      }
      const audioBlob = stopAudioRecording();
      if (audioBlob && (!aiPrompt || aiPrompt.startsWith('🎙️'))) {
        setAiPrompt("🎙️ Transcribing voice...");
        try {
          const res = await sendAudioToVoiceBridge(audioBlob, { lang: 'hi' });
          if (res.user_transcript) {
            setAiPrompt(res.user_transcript);
          } else {
            setAiPrompt("");
          }
        } catch (_) {
          setAiPrompt("");
        }
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'hi-IN';
        recognition.continuous = false;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsListeningVoice(true);
          setAiPrompt("🎙️ Listening... Speak your query!");
        };

        recognition.onresult = (event) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript;
          }
          if (text) {
            setAiPrompt(text);
          }
        };

        recognition.onerror = () => {
          setIsListeningVoice(false);
        };

        recognition.onend = () => {
          setIsListeningVoice(false);
          voiceRecognitionRef.current = null;
        };

        voiceRecognitionRef.current = recognition;
        recognition.start();
        return;
      } catch (_) {}
    }

    try {
      setIsListeningVoice(true);
      setAiPrompt("🎙️ Listening... Speak your mountain travel question!");
      await startAudioRecording();
    } catch (err) {
      console.error("[VoiceAI] Failed to start:", err);
      setIsListeningVoice(false);
      setAiPrompt("");
    }
  };

  const handleAiSubmit = (e) => {
    if (e) e.preventDefault();
    const cleanPrompt = aiPrompt.trim();
    if (cleanPrompt) {
      navigate(`/planner?query=${encodeURIComponent(cleanPrompt)}`);
    } else {
      navigate('/planner');
    }
  };

  const handleChipClick = (chipQuery) => {
    setAiPrompt(chipQuery);
  };

  const currentMedia = slides[currentIndex] || slides[0];

  return (
    <section className="w-full font-sans pt-3 sm:pt-5 pb-16">
      
      {/* ── 1. Hero Visual Cinematic Slideshow Banner ── */}
      <div 
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] md:w-[calc(100%-3rem)] max-w-7xl mx-auto min-h-[390px] sm:min-h-[480px] md:min-h-[530px] gap-8 rounded-2xl sm:rounded-4xl overflow-hidden relative shadow-2xl bg-stone-900 flex flex-col justify-between p-4 sm:p-10 md:p-14 text-white group"
      >
        
        {/* Layered Background Media with Seamless Crossfade & Ken Burns */}
        {slides.map((media, idx) => {
          const isActive = idx === currentIndex;

          return (
            <div
              key={idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out pointer-events-none ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
              }`}
            >
              <img
                src={media.src}
                alt={media.name}
                onError={(e) => { 
                  if (media.fallbackSrc && e.currentTarget.src !== media.fallbackSrc) {
                    e.currentTarget.src = media.fallbackSrc;
                  } else {
                    e.currentTarget.src = '/assets/yatra_sarthi/nainital.jpg';
                  }
                }}
                className="w-full h-full object-cover object-center ken-burns-hero"
              />
            </div>
          );
        })}

        {/* Clean, balanced cinematic gradient overlay */}
        <div className="absolute inset-0 z-1 pointer-events-none transition-all duration-700 bg-gradient-to-t from-black/85 via-black/35 to-black/55" />

        {/* Top Header: Minimal Occasion & Live Spotlight Tag */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-xs font-medium text-stone-200 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="truncate max-w-[200px] sm:max-w-none text-emerald-300 font-semibold">
              {currentMedia.occasion || timeBasedOccasion.title}
            </span>
          </div>

          {/* Slide Indicator Dots / Count */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-xs text-white/80 font-mono">
            <span>{currentIndex + 1}</span>
            <span className="text-white/40">/</span>
            <span>{slides.length}</span>
          </div>
        </div>

        {/* ── Main Hero Typography & Dynamic Destination ── */}
        <div className={`relative z-10 transition-all duration-500 ${
          currentMedia.videoUrl 
            ? 'max-w-xl mb-1 sm:mb-2 p-3 sm:p-5 rounded-2xl sm:rounded-3xl bg-black/40 backdrop-blur-md border border-white/15 shadow-xl' 
            : 'max-w-2xl mb-2 sm:mb-6'
        }`}>
          
          {/* Location & Altitude Pill */}
          <Link
            to={`/destinations/${currentMedia.slug}`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-medium text-white/95 mb-2 shadow-xs transition-colors group/pill"
          >
            <MapPin size={12} className="text-emerald-300" />
            <span className="truncate max-w-[140px] sm:max-w-none">{currentMedia.location}</span>
            <span className="text-white/40">•</span>
            <span className="text-emerald-200 font-semibold">{currentMedia.altitude}</span>
            <ArrowRight size={11} className="text-emerald-300 opacity-0 group-hover/pill:opacity-100 group-hover/pill:translate-x-0.5 transition-all" />
          </Link>

          {/* Clean, Bold White Hero Headline (Compact on Video Slides to keep scenery 80%+ clear) */}
          <Link to={`/destinations/${currentMedia.slug}`} className="block group/head">
            {currentMedia.videoUrl ? (
              <h1 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight mb-1.5 text-white drop-shadow-md">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-white">
                  {currentMedia.name}
                </span>
              </h1>
            ) : (
              <h1 className="text-2xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.15] mb-2 sm:mb-3 text-white drop-shadow-md">
                Experience Sacred{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-white underline decoration-emerald-400/40 decoration-wavy decoration-1 underline-offset-4 group-hover/head:decoration-emerald-300 transition-colors">
                  {currentMedia.name}
                </span>
              </h1>
            )}
          </Link>

          {/* Direct, high-signal description */}
          <p className={`text-xs text-white/90 font-medium leading-relaxed drop-shadow-sm ${
            currentMedia.videoUrl ? 'line-clamp-1 max-w-lg' : 'sm:text-base max-w-xl line-clamp-2'
          }`}>
            {currentMedia.subtitle}
          </p>
        </div>

        {/* ── Interactive Manual Arrows on Hover ── */}
        <button
          type="button"
          onClick={handlePrevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-200 active:scale-95 cursor-pointer shadow-lg"
          aria-label="Previous destination"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={handleNextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all duration-200 active:scale-95 cursor-pointer shadow-lg"
          aria-label="Next destination"
        >
          <ChevronRight size={18} />
        </button>

        {/* ── Bottom Carousel Indicator Bars ── */}
        <div className="relative z-10 flex items-center gap-1.5 w-full max-w-sm pt-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                idx === currentIndex
                  ? 'bg-emerald-400 flex-2 shadow-xs'
                  : 'bg-white/30 hover:bg-white/60 flex-1'
              }`}
              title={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>

      {/* ── 2. Curated Experiences Section (Matches Reference Screenshot) ── */}
      <div className="w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] md:w-[calc(100%-3rem)] max-w-7xl mx-auto mt-10 sm:mt-14">
        
        {/* Header & Category Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 px-1">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-stone-900 tracking-tight">
              Curated Experiences
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 font-medium mt-1">
              Find your perfect escape in the mountains.
            </p>
          </div>

          {/* Category Filter Pills (Matches Screenshot) */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
            {CURATED_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#0f3d2e] text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200/80 text-stone-600 border border-stone-200/80'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Layout matching exact screenshot proportions */}
        {activeCategory === 'All' ? (
          <div className="space-y-4 sm:space-y-6">
            {/* Top Row: 2 Featured Experiences (Munsiyari Eco-Retreat & Jageshwar Dham) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <CuratedExperienceCard item={CURATED_EXPERIENCES[0]} isLarge={true} />
              <CuratedExperienceCard item={CURATED_EXPERIENCES[1]} isLarge={true} />
            </div>

            {/* Bottom Row: 3 Experiences (Valley of Flowers, Deoria Tal, View All Destinations) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <CuratedExperienceCard item={CURATED_EXPERIENCES[2]} />
              <CuratedExperienceCard item={CURATED_EXPERIENCES[3]} />
              <ViewAllCard />
            </div>
          </div>
        ) : (
          /* Filtered Category Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredExperiences.map((item) => (
              <CuratedExperienceCard key={item.id} item={item} />
            ))}
            <ViewAllCard />
          </div>
        )}
      </div>

      {/* ── 4. Seamless Journeys 5-Step Interconnected Roadmap ── */}
      <SeamlessJourneysSection />

    </section>
  );
}
