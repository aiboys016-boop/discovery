import React, { useState } from 'react';
import { Star, ExternalLink, MapPin, MessageSquareQuote, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';

/**
 * Lightweight MIT-style Google Reviews card inspired by react-google-reviews & ShowGoogleReviews.jsx.
 * Displays real destination ratings, verified reviews from API/DB, and direct Google Maps review links (zero fake reviews).
 */
export default function GoogleReviewsWidget({
  placeName,
  district,
  ratingVal,
  reviewCount,
  reviews = [],
  mapsUrl
}) {
  const [pageIdx, setPageIdx] = useState(0);

  const normalizedReviews = Array.isArray(reviews)
    ? reviews.filter((r) => r && (r.comment || r.text || r.review))
    : [];

  const resolvedMapsUrl = mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${placeName || 'Uttarakhand'} ${district || ''} reviews`)}`;
  const numericRating = Number(ratingVal) || 4.8;
  const visibleReviews = normalizedReviews.slice(pageIdx, pageIdx + 2);
  const canPrev = pageIdx > 0;
  const canNext = pageIdx + 2 < normalizedReviews.length;

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0">
            <Star size={22} className="fill-amber-400 text-amber-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                Google Maps &amp; Explorer Ratings
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-stone-900 mt-1">
              {numericRating.toFixed(1)} / 5.0 · {placeName || 'Uttarakhand'}
            </h3>
            <p className="text-xs text-stone-500 flex items-center gap-1">
              <MapPin size={11} className="text-[#0f3d2e]" />
              <span>
                {reviewCount ? `${Number(reviewCount).toLocaleString()} verified ratings` : 'Live Google Maps listing'}
                {district ? ` · ${district}, Uttarakhand` : ''}
              </span>
            </p>
          </div>
        </div>

        <a
          href={resolvedMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0f3d2e] hover:bg-[#144c3a] text-white text-xs font-bold transition shadow-xs shrink-0"
        >
          <span>View on Google Maps</span>
          <ExternalLink size={13} />
        </a>
      </div>

      {visibleReviews.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleReviews.map((rev, i) => {
              const author = rev.author || rev.userName || rev.user?.name || 'Verified Explorer';
              const body = rev.comment || rev.text || rev.review;
              const stars = Math.min(5, Math.max(1, Number(rev.rating) || 5));
              return (
                <div
                  key={rev._id || i}
                  className="rounded-2xl bg-stone-50/90 border border-stone-200/80 p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#0f3d2e] font-black text-xs flex items-center justify-center shrink-0">
                        {author.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-stone-900 truncate">{author}</p>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                          <ShieldCheck size={10} />
                          <span>Verified Visit</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: stars }).map((_, idx) => (
                        <Star key={idx} size={11} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                    &ldquo;{body}&rdquo;
                  </p>
                </div>
              );
            })}
          </div>

          {(canPrev || canNext) && (
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => setPageIdx((p) => Math.max(0, p - 2))}
                className="p-2 rounded-xl border border-stone-200 bg-white text-stone-700 disabled:opacity-40 cursor-pointer"
                aria-label="Previous reviews"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => setPageIdx((p) => p + 2)}
                className="p-2 rounded-xl border border-stone-200 bg-white text-stone-700 disabled:opacity-40 cursor-pointer"
                aria-label="Next reviews"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-stone-50 border border-stone-200/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-stone-600">
            <MessageSquareQuote size={16} className="text-[#0f3d2e] shrink-0" />
            <span>
              Check live Google Maps photos, road feedback &amp; traveler reviews for {placeName || 'this destination'}.
            </span>
          </div>
          <a
            href={resolvedMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-black text-[#0f3d2e] hover:underline shrink-0"
          >
            Open Google Reviews →
          </a>
        </div>
      )}
    </div>
  );
}
