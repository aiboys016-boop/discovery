import api from './api';

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map();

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
    return response.data;
  });
};

export const getDestinationBySlug = async (slug) => {
  return getCachedOrFetch(`slug:${slug}`, async () => {
    const response = await api.get(`/destinations/${slug}`);
    return response.data;
  });
};

export const getDestinationRelated = async (slug) => {
  return getCachedOrFetch(`related:${slug}`, async () => {
    const response = await api.get(`/destinations/${slug}/related`);
    return response.data;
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
