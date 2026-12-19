import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, Heart, Layers, Star, MapPin, ExternalLink, Check, Plus,
  Map as MapIcon, MessageSquare
} from 'lucide-react';
import { CardSkeleton, getItemRoute, getItemImage } from './profileHelpers';

export function ExploreLaterTab({ exploreLater, onPlanNow, onRemove }) {
  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 card-shadow border border-border-light/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-border-light/60">
        <div>
          <h2 className="text-xl font-black text-text-dark flex items-center gap-2">
            <Compass className="text-forest-green" size={22} />
            <span>Explore Later (Future Intent)</span>
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Your future trip intents saved by Devbhoomi AI. Click "Plan Now" to start planning anytime.
          </p>
        </div>
        <span className="self-start sm:self-auto text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-forest-green border border-emerald-200">
          {exploreLater.length} {exploreLater.length === 1 ? 'Intent' : 'Intents'} Saved
        </span>
      </div>

      {exploreLater.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-beige/30 border border-border-light/50">
          <Compass size={40} className="mx-auto text-text-muted/60 mb-3" />
          <h3 className="font-bold text-text-dark text-base">No Future Intent Saved Yet</h3>
          <p className="text-xs text-text-muted max-w-sm mx-auto mt-1">
            Tell Devbhoomi AI in chat or voice: "Mujhe Panchachuli trek baad mein karna hai, save kar do" and it will appear here!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {exploreLater.map((item) => (
            <div key={item._id} className="bg-white border border-emerald-200/80 rounded-3xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between hover:border-emerald-400 transition-all">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                    🏔️ Explore Later
                  </span>
                  <span className="text-xs text-slate-500 font-medium">{item.date || 'Date not decided'}</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{item.destinationName} {item.activityType || 'Trek'}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.notes || item.rawIntentText || 'Saved for future trip'}</p>

                {item.savedGuideIds && item.savedGuideIds.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">SAVED VERIFIED GUIDES</span>
                    {item.savedGuideIds.map((g) => (
                      <div key={g._id || g} className="flex items-center justify-between text-xs font-semibold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 mb-1">
                        <span>👤 {g.name || 'Panchachuli Certified Guide'}</span>
                        <span className="text-emerald-700 font-bold">⭐ {g.rating || 4.8}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => onPlanNow(item)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0b533e] hover:bg-[#073c2c] text-white font-bold text-xs transition-colors shadow-xs cursor-pointer text-center"
                >
                  Plan Now
                </button>
                <button
                  onClick={() => onRemove(item._id)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FavoritesTab({
  favorites,
  favoriteCount,
  filteredFavorites,
  favCategory,
  setFavCategory,
  categoryCounts,
  favLoading,
  removeFavorite,
  addedTripIds,
  handleAddToTrip,
}) {
  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 card-shadow border border-border-light/60">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-border-light/60">
        <div>
          <h3 className="text-lg font-black text-text-dark uppercase tracking-wide font-display">
            YOUR SAVED PLACES
          </h3>
          <p className="text-xs text-muted-text font-medium mt-0.5">
            {favoriteCount === 1
              ? '1 place saved for your Uttarakhand journey.'
              : `${favoriteCount} places saved for your Uttarakhand journey.`}
          </p>
        </div>

        {favorites.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setFavCategory('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                favCategory === 'all'
                  ? 'bg-forest-green text-white shadow-sm'
                  : 'bg-beige/60 text-text-dark hover:bg-beige border border-border-light'
              }`}
            >
              All ({categoryCounts.all})
            </button>
            {categoryCounts.destination > 0 && (
              <button
                onClick={() => setFavCategory('destination')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  favCategory === 'destination'
                    ? 'bg-forest-green text-white shadow-sm'
                    : 'bg-beige/60 text-text-dark hover:bg-beige border border-border-light'
                }`}
              >
                Destinations ({categoryCounts.destination})
              </button>
            )}
            {categoryCounts.stay > 0 && (
              <button
                onClick={() => setFavCategory('stay')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  favCategory === 'stay'
                    ? 'bg-forest-green text-white shadow-sm'
                    : 'bg-beige/60 text-text-dark hover:bg-beige border border-border-light'
                }`}
              >
                Stays ({categoryCounts.stay})
              </button>
            )}
            {categoryCounts.rental > 0 && (
              <button
                onClick={() => setFavCategory('rental')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  favCategory === 'rental'
                    ? 'bg-forest-green text-white shadow-sm'
                    : 'bg-beige/60 text-text-dark hover:bg-beige border border-border-light'
                }`}
              >
                Rentals ({categoryCounts.rental})
              </button>
            )}
            {categoryCounts.activity > 0 && (
              <button
                onClick={() => setFavCategory('activity')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  favCategory === 'activity'
                    ? 'bg-forest-green text-white shadow-sm'
                    : 'bg-beige/60 text-text-dark hover:bg-beige border border-border-light'
                }`}
              >
                Activities ({categoryCounts.activity})
              </button>
            )}
          </div>
        )}
      </div>

      {favLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredFavorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredFavorites.map((fav) => {
            const item = fav.item || fav.targetId;
            if (!item) return null;

            const itemType = fav.itemType || fav.targetType || 'Destination';
            const itemId = item._id || item.id || fav._id;
            const imageUrl = getItemImage(item, itemType);
            const routeUrl = getItemRoute(itemType, item);
            const locationText = item.district
              ? `${item.district}${item.region ? ` • ${item.region}` : ''}`
              : item.city
              ? `${item.city}${item.district ? ` • ${item.district}` : ''}`
              : (typeof item.location === 'string' ? item.location : (item.location?.address || item.location?.name || 'Uttarakhand'));

            const isAddedToTrip = addedTripIds.has(itemId);

            return (
              <div
                key={fav._id || itemId}
                className="bg-white rounded-3xl overflow-hidden card-shadow border border-border-light/70 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col group"
              >
                <div className="relative h-48 w-full overflow-hidden bg-beige">
                  <img
                    src={imageUrl}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = '/assets/fallback.svg';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1 bg-white/90 backdrop-blur-sm text-forest-green text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm border border-white/40">
                    <Layers size={11} />
                    <span>{itemType}</span>
                  </div>

                  {item.rating && item.rating > 0 && (
                    <div className="absolute bottom-3.5 left-3.5 bg-white/90 backdrop-blur-sm text-text-dark text-xs font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                      <Star size={12} className="fill-earth-brown text-earth-brown" />
                      <span>{item.rating}</span>
                    </div>
                  )}

                  <button
                    onClick={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      await removeFavorite(itemType, itemId);
                    }}
                    className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-forest-green hover:bg-white hover:scale-110 transition-all duration-200 shadow-sm z-10"
                    title="Remove from favorites"
                    aria-label="Remove from favorites"
                  >
                    <Heart size={18} className="fill-forest-green text-forest-green" />
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-grow justify-between">
                  <div>
                    <Link
                      to={routeUrl}
                      className="block text-base font-bold text-text-dark hover:text-forest-green uppercase tracking-wide leading-tight mb-1 transition-colors font-display"
                    >
                      {item.name}
                    </Link>

                    <div className="flex items-center gap-1 text-muted-text text-xs font-medium mb-2.5">
                      <MapPin size={12} className="text-earth-brown flex-shrink-0" />
                      <span className="truncate">{locationText}</span>
                    </div>

                    <p className="text-muted-text text-xs line-clamp-2 leading-relaxed font-medium mb-4">
                      {item.tagline || item.shortDescription || item.description || 'Explore this authentic Himalayan wonder in Uttarakhand.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border-light/60 flex items-center gap-2">
                    <Link
                      to={routeUrl}
                      className="flex-1 py-2 px-3 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors text-center shadow-sm flex items-center justify-center gap-1"
                    >
                      <span>Explore</span>
                      <ExternalLink size={12} />
                    </Link>

                    {itemType.toLowerCase() === 'destination' && (
                      <button
                        onClick={(e) => handleAddToTrip(item, e)}
                        className={`py-2 px-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1 border ${
                          isAddedToTrip
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : 'bg-white hover:bg-beige text-text-dark border-border-light'
                        }`}
                        title="Add to current trip plan"
                      >
                        {isAddedToTrip ? (
                          <>
                            <Check size={13} className="text-emerald-600" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus size={13} />
                            <span>Add to Trip</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-[#faf9f6] rounded-3xl border border-dashed border-border-light flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-forest-green/10 text-forest-green flex items-center justify-center mb-4">
            <Heart size={30} className="text-forest-green/60" />
          </div>
          <h4 className="text-base font-bold text-text-dark mb-1 font-display">
            No saved favorites yet
          </h4>
          <p className="text-xs text-muted-text max-w-sm mb-6 leading-relaxed">
            Discover the sacred peaks, tranquil lakeside stays, and cultural heritage of Uttarakhand and save them here.
          </p>
          <Link
            to="/"
            className="px-6 py-2.5 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm"
          >
            Explore Destinations
          </Link>
        </div>
      )}
    </div>
  );
}

export function TripsTab({ trips, dataLoading, onOpenSavedTrip }) {
  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 card-shadow border border-border-light/60">
      <div className="flex items-center justify-between gap-4 mb-6 pb-5 border-b border-border-light/60">
        <div>
          <h3 className="text-lg font-black text-text-dark uppercase tracking-wide font-display">
            MY SAVED TRIPS
          </h3>
          <p className="text-xs text-muted-text font-medium mt-0.5">
            Your custom itineraries and route plans for Uttarakhand.
          </p>
        </div>
        <Link
          to="/trip-planner"
          className="px-4 py-2 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>New Trip</span>
        </Link>
      </div>

      {dataLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : trips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {trips.map((trip) => {
            const destNames = Array.isArray(trip.destinations)
              ? trip.destinations.map((d) => typeof d === 'string' ? d : (d?.name || d?.title || '')).filter(Boolean)
              : [];

            return (
              <div
                key={trip._id}
                className="bg-white rounded-3xl p-5 border border-border-light/70 card-shadow hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-base font-black text-text-dark uppercase tracking-wide font-display">
                      {trip.title || 'Uttarakhand Expedition'}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-beige text-text-dark border border-border-light uppercase">
                      {destNames.length} stops
                    </span>
                  </div>

                  {destNames.length > 0 ? (
                    <div className="text-xs font-semibold text-forest-green flex items-center flex-wrap gap-1 mb-3">
                      {destNames.slice(0, 3).map((name, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <span className="text-muted-text">→</span>}
                          <span className="bg-beige/50 px-2 py-0.5 rounded-md border border-border-light">
                            {name}
                          </span>
                        </React.Fragment>
                      ))}
                      {destNames.length > 3 && (
                        <span className="text-[11px] text-muted-text font-bold">
                          +{destNames.length - 3} more
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-text mb-3">Custom saved itinerary</p>
                  )}

                  {trip.notes && (
                    <p className="text-xs text-muted-text italic line-clamp-2 mb-4">
                      "{trip.notes}"
                    </p>
                  )}
                </div>

                <button
                  onClick={() => onOpenSavedTrip(trip)}
                  className="w-full py-2 px-3 bg-forest-green/10 hover:bg-forest-green text-forest-green hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Compass size={13} />
                  <span>Open Trip Workspace</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-[#faf9f6] rounded-3xl border border-dashed border-border-light flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-forest-green/10 text-forest-green flex items-center justify-center mb-4">
            <MapIcon size={28} className="text-forest-green/60" />
          </div>
          <h4 className="text-base font-bold text-text-dark mb-1 font-display">
            No saved trips yet
          </h4>
          <p className="text-xs text-muted-text max-w-sm mb-6 leading-relaxed">
            Create custom travel routes across Kumaon and Garhwal with live distance and altitude estimations.
          </p>
          <Link
            to="/trip-planner"
            className="px-6 py-2.5 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm"
          >
            Plan a Trip Now
          </Link>
        </div>
      )}
    </div>
  );
}

export function ReviewsTab({ reviews, dataLoading }) {
  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 card-shadow border border-border-light/60">
      <div className="flex items-center justify-between gap-4 mb-6 pb-5 border-b border-border-light/60">
        <div>
          <h3 className="text-lg font-black text-text-dark uppercase tracking-wide font-display">
            MY REVIEWS
          </h3>
          <p className="text-xs text-muted-text font-medium mt-0.5">
            Your feedback and experiences shared with the travel community.
          </p>
        </div>
      </div>

      {dataLoading ? (
        <div className="grid grid-cols-1 gap-4">
          <CardSkeleton />
        </div>
      ) : reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="p-5 bg-white rounded-2xl border border-border-light/70 card-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-base font-bold text-text-dark font-display">
                  {r.target?.name || r.targetName || 'Reviewed Destination'}
                </h4>
                <div className="flex items-center gap-1 bg-beige px-2.5 py-1 rounded-full text-xs font-black">
                  <Star size={13} className="fill-earth-brown text-earth-brown" />
                  <span>{r.rating} / 5</span>
                </div>
              </div>
              <p className="text-xs text-muted-text leading-relaxed font-medium mb-2">
                "{r.comment}"
              </p>
              {r.createdAt && (
                <span className="text-[10px] text-muted-text/80 font-bold">
                  {new Date(r.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-[#faf9f6] rounded-3xl border border-dashed border-border-light flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-forest-green/10 text-forest-green flex items-center justify-center mb-4">
            <MessageSquare size={28} className="text-forest-green/60" />
          </div>
          <h4 className="text-base font-bold text-text-dark mb-1 font-display">
            No reviews written yet
          </h4>
          <p className="text-xs text-muted-text max-w-sm mb-6 leading-relaxed">
            Visit destinations and share your authentic tips with fellow Himalayan travelers.
          </p>
          <Link
            to="/"
            className="px-6 py-2.5 bg-forest-green hover:bg-dark-green text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm"
          >
            Browse Places to Review
          </Link>
        </div>
      )}
    </div>
  );
}
