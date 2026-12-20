import React from 'react';
import { resolveOnlineAssetUrl, getOnlineFallbackPhoto } from '../../utils/onlineAssets';

// ── Skeleton Loader ──────────────────────────────────────────────────────────
export const CardSkeleton = () => (
  <div className="bg-white rounded-3xl p-4 border border-border-light/60 card-shadow animate-pulse flex flex-col">
    <div className="w-full h-44 bg-beige/60 rounded-2xl mb-4" />
    <div className="h-4 bg-beige/80 rounded w-3/4 mb-2" />
    <div className="h-3 bg-beige/60 rounded w-1/2 mb-3" />
    <div className="h-3 bg-beige/40 rounded w-full mb-1" />
    <div className="h-3 bg-beige/40 rounded w-5/6 mb-4" />
    <div className="mt-auto pt-3 border-t border-border-light/40 flex justify-between items-center">
      <div className="h-8 bg-beige/80 rounded-xl w-24" />
      <div className="h-8 bg-beige/60 rounded-xl w-24" />
    </div>
  </div>
);

// ── Helper to resolve card destination link ──────────────────────────────────
export const getItemRoute = (itemType, item) => {
  if (!item) return '/explore';
  const type = (itemType || '').toLowerCase();
  const slug = item.slug || item._id;

  if (type === 'destination') return `/destinations/${slug}`;
  if (type === 'stay') return `/stays/${slug}`;
  if (type === 'rental') return `/rentals`;
  if (type === 'activity') return `/activities/${slug}`;
  if (type === 'guide') return `/guides/${slug}`;
  if (type === 'spiritual') return `/spiritual/${slug}`;
  if (type === 'culture') return `/culture/${slug}`;
  return `/destinations/${slug}`;
};

// ── Helper to resolve cover image ────────────────────────────────────────────
export const getItemImage = (item, itemType) => {
  if (!item) return getOnlineFallbackPhoto({ category: itemType || 'Place' });
  const rawUrl =
    item.coverImage?.url ||
    (typeof item.coverImage === 'string' ? item.coverImage : null) ||
    item.image?.url ||
    (typeof item.image === 'string' ? item.image : null) ||
    (Array.isArray(item.images) && item.images.length > 0
      ? (item.images[0]?.url || (typeof item.images[0] === 'string' ? item.images[0] : null))
      : null) ||
    '';
  return resolveOnlineAssetUrl(rawUrl, { name: item.name || item.title, category: itemType || item.category || 'Place' })
    || getOnlineFallbackPhoto({ name: item.name || item.title, category: itemType || item.category || 'Place' });
};
