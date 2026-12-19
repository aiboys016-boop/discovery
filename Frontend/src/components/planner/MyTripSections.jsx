import React from 'react';
import { Link } from 'react-router-dom';
import {
  Navigation, Calendar, Users, Car, Wallet, ShieldCheck, ExternalLink,
  ChevronLeft, Check, Sparkles, MapPin, Edit3, Loader2, Bookmark,
  Compass, Mountain
} from 'lucide-react';
import WeatherWidget from './WeatherWidget';
import TripWorkspaceMap from './TripWorkspaceMap';

export function TripAtAGlanceGrid({ startName, destName, exactDurationText, travelers, transport, budgetRange }) {
  return (
    <div className="bg-[#f7f5f0] border-b border-slate-200 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1.5">
              <Navigation size={13} className="text-forest-green" /> Route
            </span>
            <strong className="text-sm font-extrabold text-slate-900 block truncate" title={`${startName} → ${destName}`}>
              {startName} → {destName}
            </strong>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1.5">
              <Calendar size={13} className="text-forest-green" /> Duration
            </span>
            <strong className="text-sm font-extrabold text-slate-900 block">
              {exactDurationText}
            </strong>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1.5">
              <Users size={13} className="text-forest-green" /> Travelers
            </span>
            <strong className="text-sm font-extrabold text-slate-900 block">
              {travelers || '2 Travelers'}
            </strong>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1.5">
              <Car size={13} className="text-forest-green" /> Transport
            </span>
            <strong className="text-sm font-extrabold text-slate-900 block">
              {transport || 'By Car'}
            </strong>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1.5">
              <Wallet size={13} className="text-forest-green" /> Budget
            </span>
            <strong className="text-sm font-extrabold text-forest-green block truncate">
              {budgetRange}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EscrowStatusBanner({ activeEscrowBooking, onOpenVoucher }) {
  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0f3d2e] border border-emerald-700/60 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-emerald-400/10 rounded-full blur-xl pointer-events-none" />

        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 bg-white/10 border border-emerald-400/30 rounded-full uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck size={12} className="text-emerald-300" />
              Escrow Protected Booking
            </span>
            <span className="text-[10px] font-semibold text-emerald-200/80">
              Ref: {activeEscrowBooking.bookingReference || 'DU-2026-UK07'}
            </span>
          </div>

          <h4 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <span>Funds Protected in Escrow</span>
            <span className="text-xs font-semibold text-emerald-300 bg-emerald-900/80 px-2 py-0.5 rounded border border-emerald-600/40">
              ₹{(activeEscrowBooking.totalAmount || activeEscrowBooking.amount || 3200).toLocaleString('en-IN')} Locked
            </span>
          </h4>

          <p className="text-xs text-emerald-100/80 leading-relaxed">
            Step 2 of 3: Meet your verified host or vehicle partner on-site. Only share your secret 4-digit OTP below after verifying the keys and room.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/15">
          <div className="text-right">
            <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">
              Handshake OTP
            </span>
            <span className="text-2xl sm:text-3xl font-mono font-black text-white tracking-widest">
              {activeEscrowBooking.checkInOtp || '7294'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenVoucher}
            className="px-3 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-all shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <span>Voucher</span>
            <ExternalLink size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OptionalRecommendationsSection({ dest, destName, displayStays, displayGuides }) {
  const districtLabel = typeof dest === 'string' ? dest : (dest?.district || destName);

  return (
    <div className="space-y-8 pt-4 border-t border-slate-200">
      {displayStays.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
                Other Stays You May Like
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Optional recommendations near {districtLabel} (Not your confirmed overnight stay)
              </p>
            </div>
            <Link to="/stays" className="text-xs sm:text-sm font-extrabold text-forest-green hover:underline">
              View All Stays →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayStays.map((stay) => (
              <div key={stay.id || stay._id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div>
                  <div className="h-40 rounded-xl overflow-hidden bg-slate-100 mb-3.5 relative">
                    <img
                      src={stay.image || '/assets/fallback.svg'}
                      alt={stay.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => { e.target.src = '/assets/fallback.svg'; }}
                    />
                    {stay.score && (
                      <div className="absolute top-2.5 right-2.5 bg-forest-green text-white text-xs font-black px-2 py-0.5 rounded-full shadow-sm">
                        Match: {stay.score}/100
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                      {stay.category || 'Stay'}
                    </span>
                    {typeof stay.distanceKm === 'number' && (
                      <span className="text-xs font-bold text-forest-green">
                        {stay.distanceKm} km away
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 text-base leading-snug">
                    {stay.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    📍 {typeof stay.location === 'string' ? stay.location : (stay.location?.address || stay.location?.name || stay.city || stay.district || 'Uttarakhand')}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-black text-forest-green">
                    ₹{stay.pricePerNight || stay.pricing?.amount || stay.price?.amount || 3200} / night
                  </span>
                  <Link to={`/stays/${stay.slug || stay.id || stay._id}`} className="text-xs font-bold text-forest-green hover:underline">
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {displayGuides.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
                Other Local Guides
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Certified and experienced mountain guides available for hire in {districtLabel}
              </p>
            </div>
            <Link to="/guides" className="text-xs sm:text-sm font-extrabold text-forest-green hover:underline">
              View All Guides →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayGuides.map((guide) => (
              <div key={guide._id || guide.slug} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <img
                      src={guide.profileImage || guide.image || '/assets/fallback.svg'}
                      alt={guide.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/assets/fallback.svg'; }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-sm truncate flex items-center gap-1">
                      {guide.name}
                      {guide.verifiedByGovt && <ShieldCheck size={14} className="text-forest-green shrink-0" />}
                    </h4>
                    <p className="text-xs text-slate-500">
                      📍 {typeof guide.location === 'string' ? guide.location : (guide.location?.address || guide.location?.name || guide.city || guide.district || 'Uttarakhand')}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-black text-forest-green">
                    {guide.pricePerDay ? `₹${guide.pricePerDay} / day` : 'Tariff on inquiry'}
                  </span>
                  <Link to={`/guides/${guide.slug || guide._id}`} className="text-xs font-bold text-forest-green hover:underline">
                    View Profile →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TripHeader({
  session,
  dest,
  destName,
  startName,
  exactDurationText,
  saveStatus,
  onBack,
  onModify,
  onOpenCopilot,
  onSaveTrip,
}) {
  return (
    <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6 lg:px-8 shadow-2xs">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-forest-green font-bold text-xs border border-slate-200 shadow-2xs transition-all cursor-pointer"
          >
            <ChevronLeft size={15} />
            <span>Back to Planner</span>
          </button>

          <div className="flex items-center gap-2">
            <Link
              to="/trekker"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-all shadow-2xs"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span>Trekker Live &amp; SOS</span>
            </Link>

            <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5 ${
              session.status === 'Saved'
                ? 'bg-forest-green text-white'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}>
              {session.status === 'Saved' ? <Check size={13} /> : <Sparkles size={13} />}
              {session.status === 'Saved' ? 'Saved to Profile' : 'Custom Itinerary'}
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 font-display leading-tight tracking-tight">
              My {destName} Trip
            </h1>
            <p className="text-sm md:text-base font-bold text-slate-600 mt-1.5 flex items-center gap-2 flex-wrap">
              <span className="text-forest-green font-extrabold flex items-center gap-1">
                <MapPin size={16} /> {startName}
              </span>
              <span className="text-slate-400">→</span>
              <span className="text-slate-900 font-extrabold">{destName}</span>
              <span className="text-slate-400">•</span>
              <span>{session.startDate ? `${session.startDate} – ${session.endDate || ''}` : '15 Oct – 18 Oct'}</span>
              <span className="text-slate-400">•</span>
              <strong className="text-slate-900">{exactDurationText}</strong>
              <span className="text-slate-400">•</span>
              <span>{session.travelers || '2 Travelers'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {dest.coordinates && dest.coordinates.length === 2 && (
              <WeatherWidget lat={dest.coordinates[0]} lng={dest.coordinates[1]} name={destName} />
            )}

            <button
              onClick={onModify}
              className="px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <Edit3 size={14} /> Modify Trip
            </button>

            <button
              onClick={onOpenCopilot}
              className="px-3.5 py-2 text-xs font-bold rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <Sparkles size={14} className="text-indigo-600" /> Ask Copilot
            </button>

            <button
              onClick={onSaveTrip}
              disabled={saveStatus === 'SAVING' || saveStatus === 'SAVED'}
              className={`px-4 py-2 text-xs font-bold rounded-xl uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer ${
                saveStatus === 'SAVED'
                  ? 'bg-forest-green text-white cursor-default'
                  : saveStatus === 'ERROR'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-forest-green hover:bg-dark-green text-white'
              }`}
            >
              {saveStatus === 'SAVING' ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Saving...
                </>
              ) : saveStatus === 'SAVED' ? (
                <>
                  <Check size={14} /> ✓ Saved
                </>
              ) : (
                <>
                  <Bookmark size={14} /> Save Trip
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TripDayRibbon({ dayPlans, activeDayIndex, onSelectDay }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 font-display tracking-tight">
            YOUR JOURNEY
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Verified day-by-day plan ({dayPlans.length} Days) · Focus any day to highlight route &amp; map
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar text-sm">
        {dayPlans.map((day, idx) => {
          const isActive = idx === activeDayIndex;
          const isPast = idx < activeDayIndex;

          return (
            <button
              key={`ribbon-${idx}`}
              onClick={() => onSelectDay(idx)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap border cursor-pointer ${
                isActive
                  ? 'bg-forest-green text-white font-bold shadow-sm border-forest-green scale-[1.02]'
                  : isPast
                  ? 'bg-white text-forest-green font-semibold border-forest-green/30 hover:bg-slate-50'
                  : 'bg-white text-slate-700 font-semibold border-slate-200 hover:border-forest-green/40 hover:bg-slate-50'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${
                isActive ? 'bg-white text-forest-green' : isPast ? 'bg-forest-green text-white' : 'bg-slate-100 text-slate-800'
              }`}>
                {isPast ? '✓' : day.dayNumber}
              </span>
              <span>DAY {day.dayNumber}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TripMapSidebar({ mobileTab, session, activeDayIndex, dayPlansLength, onSelectDay, onResetDay }) {
  return (
    <div className={`lg:col-span-5 lg:sticky lg:top-24 space-y-4 ${mobileTab === 'map' ? 'block' : 'hidden lg:block'}`}>
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-forest-green/10 flex items-center justify-center">
              <Compass size={16} className="text-forest-green" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              Journey Map
            </h3>
          </div>
          <span className="text-xs text-forest-green font-extrabold bg-forest-green/10 px-2.5 py-1 rounded-full">
            Day {activeDayIndex + 1} of {dayPlansLength}
          </span>
        </div>

        <div className="h-[420px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
          <TripWorkspaceMap
            tripSession={session}
            activeDayIndex={activeDayIndex}
            onSelectDay={onSelectDay}
          />
        </div>

        <div className="mt-3.5 pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap text-[11px] font-medium text-slate-600">
            <span className="flex items-center gap-1">🟢 Start</span>
            <span>•</span>
            <span className="flex items-center gap-1">📍 Place</span>
            <span>•</span>
            <span className="flex items-center gap-1">🥾 Activity</span>
            <span>•</span>
            <span className="flex items-center gap-1">🏨 Stay</span>
            <span>•</span>
            <span className="flex items-center gap-1">🔴 End</span>
          </div>
          <button
            onClick={onResetDay}
            className="text-forest-green font-bold hover:underline cursor-pointer text-xs"
          >
            Reset to Day 1
          </button>
        </div>
      </div>
    </div>
  );
}

export function TripLoadingState({ navbar }) {
  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans">
      {navbar}
      <div className="flex-1 flex items-center justify-center pt-24">
        <div className="text-center p-8">
          <Loader2 size={32} className="animate-spin text-forest-green mx-auto mb-3" />
          <p className="font-bold text-text-dark text-sm">Loading your trip workspace...</p>
        </div>
      </div>
    </div>
  );
}

export function TripMobileTabs({ mobileTab, setMobileTab }) {
  return (
    <div className="lg:hidden flex items-center p-1 bg-stone-200/80 rounded-2xl mb-4 max-w-sm mx-auto shadow-2xs">
      <button
        type="button"
        onClick={() => setMobileTab('itinerary')}
        className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
          mobileTab === 'itinerary'
            ? 'bg-white text-[#0f3d2e] shadow-sm font-black'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <span>📋 Day Itinerary</span>
      </button>
      <button
        type="button"
        onClick={() => setMobileTab('map')}
        className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
          mobileTab === 'map'
            ? 'bg-white text-[#0f3d2e] shadow-sm font-black'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <span>🗺️ Live Route Map</span>
      </button>
    </div>
  );
}

export function TripEmptyState({ navbar }) {
  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans">
      {navbar}
      <div className="flex-1 flex items-center justify-center pt-24 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-border-light shadow-sm text-center">
          <Mountain size={36} className="text-forest-green/50 mx-auto mb-3" />
          <h3 className="font-display font-bold text-xl text-text-dark mb-2">No Active Trip Found</h3>
          <p className="text-xs text-muted-text mb-6">
            Start by setting up your starting location, destination, and preferences in the Trip Planner.
          </p>
          <Link to="/trip-planner" className="btn-primary text-xs py-2.5 px-6 rounded-full inline-flex items-center gap-2">
            <Compass size={14} /> Plan a Trip
          </Link>
        </div>
      </div>
    </div>
  );
}
