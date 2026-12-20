import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Home, Utensils, Car, Star, ShieldCheck, ExternalLink, MapPin } from 'lucide-react';
import { getStoredUserLocation } from '../../utils/geoHelpers';

export default function SmartSuggestionStrip({
  destination,
  exploreData,
  relatedStays = [],
  bestTime,
  ratingVal,
  reviewCount
}) {
  if (!destination) return null;

  const userLoc = getStoredUserLocation();
  const originCity = userLoc?.city || userLoc?.nearestHub?.city || 'Dehradun / Haldwani';

  const smartBrief = exploreData?.smartBrief || {};
  const staysList = (smartBrief.fixedPriceStays?.length ? smartBrief.fixedPriceStays : relatedStays) || [];
  const topStay = staysList[0] || null;
  const eateries = (smartBrief.eateries?.length ? smartBrief.eateries : exploreData?.eateries) || [];
  const rentals = (smartBrief.originRentals?.length ? smartBrief.originRentals : exploreData?.rentals) || [];
  const topRental = rentals[0] || null;

  const coords = destination?.location?.coordinates;
  const mapsReviewUrl = smartBrief?.googleReviews?.mapsSearchUrl || (
    Array.isArray(coords) && coords.length === 2
      ? `https://www.google.com/maps/search/?api=1&query=${coords[1]},${coords[0]}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${destination.name} Uttarakhand reviews`)}`
  );

  const stayPrice = topStay?.price?.amount || topStay?.price || topStay?.pricePerNight;

  return (
    <section
      aria-label="Smart zero-scroll trip brief"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 w-full"
    >
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200/90 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#0f3d2e] text-[10px] font-black uppercase tracking-wider">
              <ShieldCheck size={12} />
              <span>Smart Instant Brief</span>
            </span>
            <h2 className="text-sm sm:text-base font-black text-stone-900">
              Everything to Plan {destination.name} — Above the Fold
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-stone-500">
            Zero scroll · Fixed partner rates &amp; local tariff estimate
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* 1. When to Trek / Best Season */}
          <div className="rounded-2xl bg-stone-50/80 border border-stone-200/80 p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-800 mb-1.5">
                <Calendar size={13} />
                <span>When to Visit &amp; Trek</span>
              </div>
              <p className="text-sm font-black text-stone-900">
                {smartBrief.bestSeason || bestTime || 'Apr – Jun & Sep – Nov'}
              </p>
              <p className="text-xs text-stone-600 mt-1 line-clamp-2">
                {smartBrief.seasonNote || `Clear Himalayan visibility in ${destination.district || 'Uttarakhand'}.`}
              </p>
            </div>
            <a
              href="#radar"
              className="mt-2.5 text-[11px] font-bold text-[#0f3d2e] hover:underline inline-flex items-center gap-1"
            >
              <span>Check live weather &amp; trail spots →</span>
            </a>
          </div>

          {/* 2. Partner Pahadi Huts & Fixed-Price Camps */}
          <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200/90 p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0f3d2e]">
                  <Home size={13} />
                  <span>Camps &amp; Pahadi Huts</span>
                </span>
                {topStay && (topStay.isFixedPrice || topStay.isPartnerListing) && (
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-[#0f3d2e] text-emerald-200">
                    Fixed Price
                  </span>
                )}
              </div>
              {topStay ? (
                <>
                  <p className="text-sm font-black text-stone-900 line-clamp-1">{topStay.name}</p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {stayPrice ? `₹${Number(stayPrice).toLocaleString('en-IN')} / night` : 'Tariff on listing'} · {topStay.city || topStay.district}
                  </p>
                </>
              ) : (
                <p className="text-xs text-stone-600">Browse verified Pahadi huts &amp; camps in {destination.district}.</p>
              )}
            </div>
            {topStay ? (
              <Link
                to={`/stays/${topStay.slug || topStay._id}`}
                state={{ preloadedItem: topStay }}
                className="mt-2.5 text-[11px] font-black text-[#0f3d2e] hover:underline"
              >
                Book Fixed-Price Stay →
              </Link>
            ) : (
              <Link to="/stays" className="mt-2.5 text-[11px] font-black text-[#0f3d2e] hover:underline">
                View All Stays →
              </Link>
            )}
          </div>

          {/* 3. Nearby Dhabas / Restaurants & Estimated Meal Pricing */}
          <div className="rounded-2xl bg-stone-50/80 border border-stone-200/80 p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-800 mb-1.5">
                <Utensils size={13} />
                <span>Food, Dhabas &amp; Pricing</span>
              </div>
              {eateries.length > 0 ? (
                <ul className="space-y-1.5">
                  {eateries.slice(0, 2).map((eat, i) => (
                    <li key={eat.placeId || i} className="text-xs">
                      <span className="font-bold text-stone-900 line-clamp-1">{eat.name}</span>
                      <span className="text-[11px] text-stone-600 block">
                        {eat.estimatedMealRange}{eat.distanceKm != null ? ` · ~${eat.distanceKm} km` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-stone-600">
                  Local Pahadi thali &amp; tea stalls nearby (~₹120–₹280 est.). Check radar spots below.
                </p>
              )}
            </div>
            <a
              href="#radar"
              className="mt-2.5 text-[11px] font-bold text-[#0f3d2e] hover:underline inline-flex items-center gap-1"
            >
              <MapPin size={11} />
              <span>All Nearby Dhabas &amp; Spots →</span>
            </a>
          </div>

          {/* 4. Origin Transport + Google Maps Reviews */}
          <div className="rounded-2xl bg-stone-50/80 border border-stone-200/80 p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0f3d2e]">
                  <Car size={13} />
                  <span>From {originCity} &amp; Reviews</span>
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-black text-amber-600">
                  <Star size={11} className="fill-amber-400 text-amber-400" />
                  <span>{ratingVal || '4.8'}</span>
                  {reviewCount ? <span className="text-stone-400 font-normal">({reviewCount})</span> : null}
                </span>
              </div>
              <p className="text-xs font-bold text-stone-900 line-clamp-1">
                {topRental
                  ? `${topRental.name}${topRental.price ? ` · ₹${Number(topRental.price).toLocaleString('en-IN')}/day` : ''}`
                  : `Bikes & Hill Taxis via ${destination.district || 'Nearby Hub'}`}
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Self-drive 4–5h rides or intercity Max/Cab available.
              </p>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
              <Link
                to={`/rentals?city=${encodeURIComponent(destination.district || destination.city || originCity)}`}
                className="font-black text-[#0f3d2e] hover:underline"
              >
                Book Bike / Cab →
              </Link>
              <a
                href={mapsReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-stone-600 hover:text-[#0f3d2e]"
              >
                <span>Google Maps</span>
                <ExternalLink size={10} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
