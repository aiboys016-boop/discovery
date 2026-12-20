import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Sparkles, X, MapPin, ExternalLink } from 'lucide-react';
import { getOnlineFallbackPhoto } from '../../utils/onlineAssets';

/**
 * Lightweight Instagram-style Stories & Pahadi Culture Showcase inspired by zuck.js & react-instagram-feed.
 * Highlights verified local Pahadi huts, camps, food & cultural moments cleanly without heavy embeds.
 */
export default function InstagramCultureFeed({
  title = 'Pahadi Culture, Huts & Local Stories',
  subtitle = 'Real homestays, folk heritage, and mountain reels from local hosts across Uttarakhand.',
  items = [],
  destinationName = ''
}) {
  const [activeStory, setActiveStory] = useState(null);

  const fallbackStories = [
    {
      id: 'kumaon-hut',
      title: destinationName ? `${destinationName} Pahadi Hut` : 'Pithoragarh Stone Huts',
      tag: 'Pahadi Hut',
      location: destinationName || 'Pithoragarh, Kumaon',
      image: getOnlineFallbackPhoto({ name: 'stayCottage', category: 'Stay' }),
      caption: 'Traditional Kumaoni stone & wood homes with home-cooked madua roti & bhatt ki churkani.',
      link: '/stays'
    },
    {
      id: 'alpine-camp',
      title: 'Fixed-Price Base Camps',
      tag: 'Fixed Price',
      location: 'Munsiyari & Chopta',
      image: getOnlineFallbackPhoto({ name: 'camp', category: 'camp' }),
      caption: 'Transparent alpine dome tents with zero hidden surge pricing for trekkers.',
      link: '/stays'
    },
    {
      id: 'pahadi-culture',
      title: 'Jageshwar & Aipan Heritage',
      tag: 'Culture',
      location: 'Almora & Pithoragarh',
      image: getOnlineFallbackPhoto({ name: 'jageshwar', category: 'temple' }),
      caption: 'Explore ancient stone architecture, Choliya folk traditions & village walks.',
      link: '/culture'
    },
    {
      id: 'mountain-rides',
      title: 'Himalayan Bike & Taxi Hubs',
      tag: 'Rentals',
      location: 'Haldwani · Kathgodam · Rishikesh',
      image: getOnlineFallbackPhoto({ name: 'enfield', category: 'bike' }),
      caption: '4–5 hr local scooters or multi-day Himalayan cruisers & hill Max taxis.',
      link: '/'
    }
  ];

  const feedCards = Array.isArray(items) && items.length > 0
    ? items.slice(0, 4).map((item, idx) => ({
        id: item._id || item.slug || idx,
        title: item.name || item.title,
        tag: item.isPartnerListing ? 'Pahadi Partner' : (item.category || 'Verified'),
        location: item.city || item.district || destinationName || 'Uttarakhand',
        image: item.image || item.coverImage?.url || getOnlineFallbackPhoto(item),
        caption: item.description || `${item.name || item.title} — verified local Himalayan stay & experience.`,
        link: item.slug || item._id ? `/stays/${item.slug || item._id}` : '/stays'
      }))
    : fallbackStories;

  return (
    <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200/80 px-2.5 py-0.5 rounded-full mb-1.5">
            <Camera size={11} />
            <span>Community &amp; Culture Feed</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">{title}</h3>
          <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>
        </div>

        <Link
          to="/partner/onboarding"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-stone-900 hover:bg-[#0f3d2e] text-white text-xs font-bold transition shrink-0 self-start sm:self-auto"
        >
          <Sparkles size={12} />
          <span>List Your Pahadi Story</span>
        </Link>
      </div>

      {/* Stories Ring Row (zuck.js inspired) */}
      <div className="flex items-center gap-4 overflow-x-auto pb-3 mb-4 border-b border-stone-100">
        {feedCards.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveStory(story)}
            className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
          >
            <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-emerald-600 group-hover:scale-105 transition-transform">
              <div className="p-0.5 rounded-full bg-white">
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-14 h-14 rounded-full object-cover bg-stone-100"
                />
              </div>
            </div>
            <span className="text-[11px] font-bold text-stone-700 max-w-[78px] truncate">
              {story.tag}
            </span>
          </button>
        ))}
      </div>

      {/* 4-Card Instagram-Style Visual Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {feedCards.map((card) => (
          <div
            key={card.id}
            onClick={() => setActiveStory(card)}
            className="group relative rounded-2xl overflow-hidden border border-stone-200/80 bg-stone-100 aspect-[4/5] cursor-pointer"
          >
            <img
              src={card.image}
              alt={card.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 text-stone-900 text-[9px] font-black uppercase tracking-wider">
              {card.tag}
            </span>
            <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
              <p className="text-xs font-black leading-snug line-clamp-2">{card.title}</p>
              <p className="text-[10px] text-white/80 flex items-center gap-1 mt-1 truncate">
                <MapPin size={10} className="shrink-0" />
                <span className="truncate">{card.location}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Lightweight Story Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 bg-stone-900">
              <img src={activeStory.image} alt={activeStory.title} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                aria-label="Close story"
              >
                <X size={16} />
              </button>
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-stone-900 text-[10px] font-black uppercase">
                {activeStory.tag}
              </span>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <h4 className="text-base font-black text-stone-900">{activeStory.title}</h4>
                <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                  <MapPin size={11} className="text-[#0f3d2e]" />
                  <span>{activeStory.location}</span>
                </p>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{activeStory.caption}</p>
              <div className="pt-2 flex items-center justify-between">
                <Link
                  to={activeStory.link}
                  onClick={() => setActiveStory(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold hover:bg-[#144c3a]"
                >
                  <span>Explore Listing</span>
                  <ExternalLink size={12} />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="text-xs font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
