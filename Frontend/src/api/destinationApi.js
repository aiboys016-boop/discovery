import api from './api';
import { resolveOnlineAssetUrl, getOnlineFallbackPhoto } from '../utils/onlineAssets';

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map();

const normalizeMediaField = (val, ctx) => {
  if (!val) return val;
  if (typeof val === 'string') return resolveOnlineAssetUrl(val, ctx) || val;
  if (typeof val === 'object' && val.url) {
    return { ...val, url: resolveOnlineAssetUrl(val.url, ctx) || val.url };
  }
  return val;
};

const normalizeEntityMedia = (entity) => {
  if (!entity || typeof entity !== 'object') return entity;
  const ctx = { name: entity.name || entity.title || entity.slug, category: entity.category || entity.type };
  const coverImage = normalizeMediaField(entity.coverImage, ctx);
  const image = normalizeMediaField(entity.image, ctx);
  const resolvedCover = (typeof coverImage === 'string' ? coverImage : coverImage?.url)
    || (typeof image === 'string' ? image : image?.url)
    || getOnlineFallbackPhoto(ctx);

  return {
    ...entity,
    coverImage: typeof coverImage === 'object' && coverImage !== null
      ? coverImage
      : { url: resolvedCover },
    image: image || resolvedCover,
    images: Array.isArray(entity.images) ? entity.images.map((i) => normalizeMediaField(i, ctx)) : entity.images,
    gallery: Array.isArray(entity.gallery) ? entity.gallery.map((g) => normalizeMediaField(g, ctx)) : entity.gallery,
  };
};

const getCachedOrFetch = async (key, fetcher) => {
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }
  const data = await fetcher();
  responseCache.set(key, { data, ts: Date.now() });
  return data;
};

export const getDestinations = async () => {
  return getCachedOrFetch('all', async () => {
    const response = await api.get('/destinations');
    const payload = response.data;
    if (payload?.success && Array.isArray(payload.data)) {
      return { ...payload, data: payload.data.map(normalizeEntityMedia) };
    }
    return payload;
  });
};

export const getDestinationBySlug = async (slug) => {
  const allCached = responseCache.get('all');
  if (allCached && Date.now() - allCached.ts < CACHE_TTL_MS) {
    const list = allCached.data?.data || allCached.data;
    if (Array.isArray(list)) {
      const match = list.find((d) => d.slug === slug);
      if (match) {
        return { success: true, data: match };
      }
    }
  }
  return getCachedOrFetch(`slug:${slug}`, async () => {
    const response = await api.get(`/destinations/${slug}`);
    const payload = response.data;
    if (payload?.success && payload.data) {
      return { ...payload, data: normalizeEntityMedia(payload.data) };
    }
    return payload;
  });
};

export const getDestinationRelated = async (slug) => {
  return getCachedOrFetch(`related:${slug}`, async () => {
    const response = await api.get(`/destinations/${slug}/related`);
    const payload = response.data;
    if (payload?.success && payload.data) {
      const d = payload.data;
      return {
        ...payload,
        data: {
          ...d,
          stays: Array.isArray(d.stays) ? d.stays.map(normalizeEntityMedia) : d.stays,
          thingsToDo: Array.isArray(d.thingsToDo) ? d.thingsToDo.map(normalizeEntityMedia) : d.thingsToDo,
          placesToVisit: Array.isArray(d.placesToVisit) ? d.placesToVisit.map(normalizeEntityMedia) : d.placesToVisit,
        }
      };
    }
    return payload;
  });
};

export const getDestinationExplore = async (slug, params = {}) => {
  const response = await api.get(`/destinations/${slug}/explore`, { params });
  return response.data;
};
export const createDestination = async (data) => {
  responseCache.clear();
  const response = await api.post('/destinations', data);
  return response.data;
};

export const updateDestination = async (id, data) => {
  responseCache.clear();
  const response = await api.put(`/destinations/${id}`, data);
  return response.data;
};

export const deleteDestination = async (id) => {
  responseCache.clear();
  const response = await api.delete(`/destinations/${id}`);
  return response.data;
};
