import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, ChevronRight, Calendar, Clock, Star, Sparkles, Send, Zap, Radio
} from 'lucide-react';
import { getCardImages, handleEntityImageError } from '../../utils/imageHelpers';
import DestinationWeatherCard from '../widgets/DestinationWeatherCard';

export function DestinationStaysNearby({ destination, stays }) {
  return (
    <div id="stays" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-xl font-black text-stone-900 tracking-tight">
            Stays Nearby
          </h3>
          <p className="text-xs text-stone-500">
            Homestays, lodges, and camps in {destination.district}
          </p>
        </div>
        <Link to="/stays" className="text-xs font-black text-[#0f3d2e] hover:underline">
          View All Stays →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {stays.slice(0, 4).map((stay, idx) => {
          const price = stay.price?.amount || stay.pricePerNight || '2,400';
          const cardImg = getCardImages(stay)[0];
          return (
            <div
              key={stay._id || stay.slug || idx}
              className="bg-stone-50/70 rounded-2xl p-3 border border-stone-200/80 flex flex-col justify-between hover:border-[#0f3d2e]/40 hover:shadow-md transition-all group"
            >
              <div>
                <div className="h-36 rounded-xl overflow-hidden bg-stone-200 mb-2.5 relative">
                  <img
                    src={cardImg}
                    alt=""
                    onError={(e) => handleEntityImageError(e, stay)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 z-10 bg-[#0f3d2e]/90 text-emerald-200 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs backdrop-blur-md">
                    {stay.isPartnerListing ? '🏡 Pahadi Partner' : '🏡 KMVN / Govt'}
                  </span>
                  {(stay.isFixedPrice || stay.isPartnerListing) && (
                    <span className="absolute top-2 right-2 z-10 bg-white/95 text-[#0f3d2e] border border-emerald-200 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                      Fixed Price
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-stone-900 text-sm line-clamp-1 group-hover:text-[#0f3d2e] transition-colors">
                  {stay.name}
                </h4>
                <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                  <MapPin size={12} className="text-[#0f3d2e]" />
                  <span>{stay.city || stay.district || destination.district}</span>
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-stone-200 flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-stone-400 font-black uppercase block">Official Tariff</span>
                  <span className="text-sm font-black text-[#0f3d2e]">
                    ₹{Number(price).toLocaleString('en-IN')}<span className="text-[10px] font-normal text-stone-500"> / night</span>
                  </span>
                </div>
                <Link
                  to={`/stays/${stay.slug || stay._id}`}
                  state={{ preloadedItem: stay }}
                  className="px-3 py-1.5 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold hover:bg-[#165540] transition shadow-xs"
                >
                  View Stay
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DestinationAdventuresNearby({ destination, thingsToDo }) {
  return (
    <div id="activities" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-xl font-black text-stone-900 tracking-tight">
            Activities &amp; Treks
          </h3>
          <p className="text-xs text-stone-500">
            Trails and outdoor activities near {destination.name}
          </p>
        </div>
        <Link to="/activities" className="text-xs font-black text-[#0f3d2e] hover:underline">
          All Activities →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {thingsToDo.slice(0, 4).map((act) => (
          <Link
            key={act._id || act.slug}
            to={`/activities/${act.slug || act._id}`}
            state={{ preloadedItem: act }}
            className="bg-stone-50/70 rounded-2xl p-3 border border-stone-200/80 flex items-center gap-3 hover:border-[#0f3d2e]/40 hover:shadow-md transition-all group"
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-200 shrink-0">
              <img
                src={getCardImages(act)[0]}
                alt={act.name}
                onError={(e) => handleEntityImageError(e, act)}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[9px] font-black text-[#0f3d2e] bg-emerald-100 px-2 py-0.5 rounded-md uppercase">
                {act.category || 'Adventure'}
              </span>
              <h4 className="font-bold text-stone-900 text-xs truncate mt-1 group-hover:text-[#0f3d2e] transition-colors">
                {act.name}
              </h4>
              <p className="text-[11px] text-stone-500 truncate mt-0.5">
                📍 {act.district || destination.district}
              </p>
            </div>
            <ChevronRight size={16} className="text-stone-400 group-hover:text-[#0f3d2e] group-hover:translate-x-1 transition-transform" />
          </Link>
        ))}
      </div>
    </div>
  );
}

export function DestinationKeyFactsGrid({ destination, bestTime, durationText, ratingVal, reviewCount, reviews }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 w-full">
      <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-xs grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#0f3d2e] flex items-center justify-center shrink-0 border border-emerald-100">
            <MapPin size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">District &amp; State</span>
            <p className="text-sm font-extrabold text-stone-900">{destination.district}, Uttarakhand</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#0f3d2e] flex items-center justify-center shrink-0 border border-emerald-100">
            <Calendar size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">Best Time to Visit</span>
            <p className="text-sm font-extrabold text-stone-900">{bestTime}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#0f3d2e] flex items-center justify-center shrink-0 border border-emerald-100">
            <Clock size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">Recommended Stay</span>
            <p className="text-sm font-extrabold text-stone-900">{durationText}</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
            <Star size={20} className="fill-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-black text-stone-400 uppercase tracking-wider block">Rating</span>
            <p className="text-sm font-extrabold text-stone-900">
              {ratingVal} / 5{' '}
              {reviewCount ? (
                <span className="text-xs text-stone-400 font-normal">({reviewCount.toLocaleString()})</span>
              ) : reviews.length > 0 ? (
                <span className="text-xs text-stone-400 font-normal">({reviews.length})</span>
              ) : (
                <span className="text-xs text-emerald-600 font-semibold">(Verified)</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DestinationCopilotSidebar({ destination, copilotPrompt, setCopilotPrompt, onSubmit, onNavigatePrompt }) {
  return (
    <div className="lg:col-span-1 space-y-6">
      <DestinationWeatherCard
        destinationName={destination.name}
        lat={destination.latitude || destination.coordinates?.lat || destination.location?.coordinates?.[1] || 29.35}
        lon={destination.longitude || destination.coordinates?.lng || destination.location?.coordinates?.[0] || 79.5667}
      />

      <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#0f3d2e]"></span>
            </span>
            <span className="text-xs font-black text-stone-900 tracking-tight">Trip Assistant</span>
          </div>
          <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
            Online
          </span>
        </div>

        <h3 className="text-lg font-black text-stone-900 leading-tight mb-1">
          Plan your {destination.name} trip
        </h3>
        <p className="text-xs text-stone-500 leading-relaxed mb-4">
          Get itinerary ideas, route tips, and weather info for {destination.name}.
        </p>

        <div className="space-y-1.5 mb-4">
          {[
            `Best 3-day itinerary for ${destination.name}`,
            `KMVN stays & scenic viewpoints in ${destination.name}`,
            `Road condition & weather pass for ${destination.name}`
          ].map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onNavigatePrompt(prompt)}
              className="w-full text-left p-2 rounded-xl bg-stone-50 hover:bg-emerald-50 text-[11px] font-bold text-stone-700 hover:text-[#0f3d2e] border border-stone-200/80 transition-colors flex items-center justify-between group cursor-pointer"
            >
              <span className="truncate">{prompt}</span>
              <ChevronRight size={12} className="text-stone-400 group-hover:text-[#0f3d2e] shrink-0" />
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-2.5">
          <div className="relative">
            <input
              type="text"
              id="destination-copilot-input"
              name="destinationCopilotPrompt"
              placeholder={`Ask anything about ${destination.name}...`}
              value={copilotPrompt}
              onChange={(e) => setCopilotPrompt(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-3.5 pr-10 py-2.5 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f3d2e]/30 focus:border-[#0f3d2e] transition"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-[#0f3d2e] hover:bg-[#165540] text-white rounded-lg transition-colors cursor-pointer"
              title="Send to Copilot"
            >
              <Send size={12} />
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#165540] text-white text-xs font-black flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95"
          >
            <Send size={13} className="text-emerald-300" />
            <span>Ask About {destination.name}</span>
          </button>
        </form>
      </div>

      <div className="bg-stone-50 rounded-3xl p-5 border border-stone-200 space-y-3">
        <div className="flex items-center gap-2 text-stone-900 font-black text-xs uppercase tracking-wider">
          <span>Emergency Helpline</span>
        </div>
        <p className="text-xs text-stone-600 leading-relaxed">
          State emergency &amp; tourist helpline numbers for {destination.district}.
        </p>
        <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-xs">
          <span className="font-bold text-stone-500">Helpline:</span>
          <span className="font-black text-rose-600">112 / 1364</span>
        </div>
      </div>
    </div>
  );
}
