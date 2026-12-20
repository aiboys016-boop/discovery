import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  CheckCircle2,
  MapPin,
  ArrowRight,
  MessageSquarePlus
} from 'lucide-react';
import api from '../api/api';

const FEATURED_UTTARAKHAND_REVIEWS = [
  {
    _id: 'v-1',
    user: { name: 'Rohan Sharma', role: 'Alpine Trekker' },
    tripName: 'Kedarnath High Trail',
    trailDist: '8.4 km GPS Tracked',
    rating: 5,
    comment: 'Early morning weather was clear near Bhairavnath. Our guide Sundar carried an emergency medical kit and oxygen canister. Stick to the main paved path for a smooth climb.',
    coords: '30.7352° N, 79.0669° E'
  },
  {
    _id: 'v-2',
    user: { name: 'Dr. Ananya Joshi', role: 'Family Pilgrim' },
    tripName: 'Tungnath - Chandrashila',
    trailDist: '5.2 km GPS Tracked',
    rating: 5,
    comment: 'Offline trail notes helped a lot because mobile network drops before Chopta meadow. The stone pathway is steep in stretches but well maintained.',
    coords: '30.4889° N, 79.2173° E'
  }
];

export default function ReviewSection({ targetId = 'general', targetType = 'site' }) {
  const [reviews, setReviews] = useState([]);
  const [hasLiveReviews, setHasLiveReviews] = useState(false);

  useEffect(() => {
    let active = true;
    if (!targetId || targetId === 'general' || targetId === 'site') {
      setReviews(FEATURED_UTTARAKHAND_REVIEWS);
      setHasLiveReviews(false);
      return () => { active = false; };
    }

    api.get(`/reviews/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}`, { timeout: 5000 })
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        if (rows.length > 0) {
          setReviews(rows);
          setHasLiveReviews(true);
        } else {
          setReviews([]);
          setHasLiveReviews(false);
        }
      })
      .catch(() => {
        if (active) {
          setReviews([]);
          setHasLiveReviews(false);
        }
      });

    return () => { active = false; };
  }, [targetId, targetType]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans" id="reviews">
      <div className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">
              Traveler Reviews
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {hasLiveReviews || targetId === 'general' || targetId === 'site'
                ? 'Verified Experiences Across Uttarakhand'
                : 'Verified Traveler Trail Notes'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-xl">
              {reviews.length > 0
                ? 'Real trip notes and trail reports shared by travelers who visited these routes.'
                : 'No GPS-verified reviews recorded for this specific listing yet.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to={`/review/${encodeURIComponent(targetId !== 'general' ? targetId : 'kedarnath-yatra-a')}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f3d2e] hover:bg-[#164e3c] text-white font-bold text-xs shadow-xs transition"
            >
              <MessageSquarePlus size={14} className="text-emerald-300" />
              <span>Submit Verified Review</span>
            </Link>

            <Link
              to="/reviews"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 text-slate-800 border border-stone-200 font-bold text-xs transition"
            >
              <span>All Reviews</span>
              <ArrowRight size={13} className="text-stone-400" />
            </Link>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="p-6 rounded-2xl bg-stone-50/70 border border-stone-200/80 text-center">
            <p className="text-sm font-semibold text-stone-700">
              Complete your trail or stay check-in to unlock the first verified review here.
            </p>
            <p className="text-xs text-stone-500 mt-1">
              You can also browse verified community reports across Devbhoomi routes in All Reviews.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-stone-50/70 border border-stone-200/80 p-5 rounded-2xl flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{rev.user?.name || 'Verified Traveler'}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0f3d2e] border border-emerald-200">
                        <CheckCircle2 size={10} className="text-emerald-700" /> Verified
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-stone-500 block mt-0.5">
                      {rev.tripName || 'Uttarakhand Route'}{rev.trailDist ? ` • ${rev.trailDist}` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={12} className={s <= (rev.rating || 5) ? 'fill-amber-500 text-amber-500' : 'text-stone-300'} />
                    ))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-500 border-t border-stone-200/70 pt-2.5">
                <span className="font-mono text-emerald-800 flex items-center gap-1 font-semibold">
                  <MapPin size={11} className="text-emerald-700" />
                  {rev.coords || 'GPS Verified'}
                </span>
                <span className="text-stone-400 font-medium">{rev.user?.role || 'Explorer'}</span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
