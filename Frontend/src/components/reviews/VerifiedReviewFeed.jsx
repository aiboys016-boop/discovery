import React from 'react';
import {
  Filter, ArrowRight, CheckCircle2, Star, MapPin, ThumbsUp, Coins, ExternalLink
} from 'lucide-react';

export default function VerifiedReviewFeed({
  publicReviews,
  filteredReviews,
  filterType,
  setFilterType,
  onWriteClick,
  onUpvote,
}) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between gap-4 flex-wrap bg-stone-100 p-3.5 rounded-2xl border border-stone-200/90 shadow-2xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={15} className="text-emerald-700" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
            Filters:
          </span>
          {[
            { id: 'all', label: `All (${publicReviews.length})` },
            { id: 'verified', label: 'Verified Only ✅' },
            { id: 'photos', label: 'With Photos 📸' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilterType(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                filterType === item.id
                  ? 'bg-[#0f3d2e] border-[#0f3d2e] text-white shadow-xs'
                  : 'bg-white border-stone-200 text-stone-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          onClick={onWriteClick}
          className="px-4 py-2 rounded-xl bg-[#0f3d2e] hover:bg-[#164e3c] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
        >
          <span>Write Review</span>
          <ArrowRight size={13} />
        </button>
      </div>

      <div className="space-y-4">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white border border-stone-200/90 hover:border-emerald-300 rounded-[26px] p-5 sm:p-7 shadow-xs hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-3 flex-wrap mb-3.5">
              <div className="flex items-center gap-3">
                <img
                  src={rev.user.avatar}
                  alt={rev.user.name}
                  className="w-11 h-11 rounded-2xl object-cover border-2 border-emerald-300 shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-black text-sm sm:text-base text-slate-900">
                      {rev.user.name}
                    </h4>
                    {rev.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E8F5E9] text-[#0f3d2e] border border-emerald-300">
                        <CheckCircle2 size={11} className="text-emerald-700" />
                        <span>VERIFIED REVIEW</span>
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-stone-600 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-md">
                      Trek Completed ({rev.trailDist || 'Tracked'})
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-500 font-mono">
                    Wallet: {rev.user.wallet} • {rev.tripName}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className={
                        s <= rev.rating
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-stone-300'
                      }
                    />
                  ))}
                </div>
                <span className="text-[11px] text-stone-500 block mt-0.5">
                  {rev.date}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-4 whitespace-pre-line">
              {rev.text}
            </p>

            {rev.tags && rev.tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mb-4">
                {rev.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {rev.photos && rev.photos.length > 0 && (
              <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-1">
                {rev.photos.map((p, idx) => (
                  <div
                    key={idx}
                    className="relative w-36 h-24 rounded-xl overflow-hidden border border-stone-200/90 shrink-0 bg-stone-100 group shadow-2xs"
                  >
                    <img
                      src={p.url}
                      alt="Trail Proof"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-1.5 flex items-end">
                      <span className="text-[9px] font-mono text-emerald-300 flex items-center gap-0.5">
                        <MapPin size={9} />
                        {p.coords}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-stone-100 pt-3.5 text-xs text-stone-500 flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onUpvote(rev.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl transition-all cursor-pointer border ${
                    rev.hasUpvoted
                      ? 'bg-[#E8F5E9] text-[#0f3d2e] border-emerald-300 font-bold'
                      : 'bg-white border-stone-200 text-stone-600 hover:text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <ThumbsUp size={13} className={rev.hasUpvoted ? 'text-emerald-700' : ''} />
                  <span>Helpful ({rev.helpfulCount})</span>
                </button>

                <span className="flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  <Coins size={14} className="text-amber-600" />
                  <span>Coins Earned: {rev.coinsEarned}</span>
                </span>

                <span className="hidden sm:inline font-mono text-[11px] text-stone-400">
                  NFT #{rev.nftTokenId}
                </span>
              </div>

              <button
                type="button"
                onClick={() => alert(`Polygonscan Explorer:\nTx: ${rev.txHash}\nToken: ${rev.nftTokenId}\nStatus: Confirmed`)}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-800 hover:text-emerald-950 hover:underline cursor-pointer font-semibold"
              >
                <span>View on Polygonscan</span>
                <ExternalLink size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
