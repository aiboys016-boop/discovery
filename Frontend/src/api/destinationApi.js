import api from './api';
import { cleanDestinationPhotos } from '../utils/destinationImages';

// Short-lived, in-memory public data only. Never persists user or private data.
const TTL = 120000;
let catalogCache = null;
let catalogRequest = null;
const detailCache = new Map();
const detailRequests = new Map();
const relatedCache = new Map();
const relatedRequests = new Map();
const fresh = entry => entry && Date.now() - entry.at < TTL;
export const getCachedDestination = slug => {
  const entry = detailCache.get(String(slug));
  return fresh(entry) ? entry.value : null;
};
export const getDestinations = async () => {
  if (fresh(catalogCache)) return catalogCache.value;
  if (catalogRequest) return catalogRequest;
  catalogRequest = api.get('/destinations', { timeout: 15000 }).then(response => {
    const raw = response.data;
    const value = raw?.success && Array.isArray(raw.data) ? { ...raw, data: raw.data.map(cleanDestinationPhotos) } : raw;
    if (value?.success && Array.isArray(value.data)) {
      const at = Date.now(); catalogCache = {at,value};
      value.data.forEach(item => { if (item?.slug && !fresh(detailCache.get(String(item.slug)))) detailCache.set(String(item.slug), {at,value:item}); });
    }
    return value;
  }).finally(() => { catalogRequest = null; });
  return catalogRequest;
};
export const getDestinationBySlug = async slug => {
  const key = String(slug);
  if (detailRequests.has(key)) return detailRequests.get(key);
  const request = api.get(`/destinations/${encodeURIComponent(key)}`, { timeout: 12000 }).then(response => {
    const raw = response.data;
    const value = raw?.success && raw.data ? { ...raw, data: cleanDestinationPhotos(raw.data) } : raw;
    if (value?.success && value.data) detailCache.set(key, {at:Date.now(), value:value.data});
    return value;
  }).finally(() => detailRequests.delete(key));
  detailRequests.set(key, request);
  return request;
};
export const getDestinationRelated = async (slug, { force = false } = {}) => {
  const key = String(slug);
  const cached = relatedCache.get(key);
  if (!force && cached && Date.now() - cached.at < 60000) return cached.value;
  if (relatedRequests.has(key)) return relatedRequests.get(key);
  const request = api.get(`/destinations/${encodeURIComponent(key)}/related`, { timeout: 12000 }).then(response => {
    const value = response.data;
    if (value?.success && value.data) relatedCache.set(key, { at: Date.now(), value });
    else relatedCache.delete(key);
    return value;
  }).catch(error => { relatedCache.delete(key); throw error; }).finally(() => relatedRequests.delete(key));
  relatedRequests.set(key, request);
  return request;
};
export const getDestinationSnapshot = async slug => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug))) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const base = import.meta.env.BASE_URL || '/';
    const response = await fetch(`${base}destination-snapshots/${encodeURIComponent(slug)}.json`, { signal: controller.signal });
    if (!response.ok) return null;
    const result = await response.json();
    if (result?.data?.slug !== slug || !result.data.name || !Number.isFinite(Date.parse(result.capturedAt))) return null;
    return { ...result, data: cleanDestinationPhotos(result.data) };
  } catch { return null; }
  finally { clearTimeout(timer); }
};
export const getDestinationExplore = async (slug, params = {}) => (await api.get(`/destinations/${encodeURIComponent(slug)}/explore`, { params })).data;
const invalidate = () => { catalogCache = null; detailCache.clear(); relatedCache.clear(); };
export const createDestination = async data => { const result = (await api.post('/destinations', data)).data; invalidate(); return result; };
export const updateDestination = async (id, data) => { const result = (await api.put(`/destinations/${id}`, data)).data; invalidate(); return result; };
export const deleteDestination = async id => { const result = (await api.delete(`/destinations/${id}`)).data; invalidate(); return result; };

export const getDestinationCatalogSnapshot = async () => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${import.meta.env.BASE_URL || '/'}destination-snapshots/_index.json`, { signal: controller.signal });
    if (!response.ok) return null;
    const result = await response.json();
    if (!Array.isArray(result?.data) || !result.data.length || !result.data.every(item => item && typeof item.name === 'string' && typeof item.slug === 'string') || !Number.isFinite(Date.parse(result.capturedAt))) return null;
    return { ...result, data: result.data.map(cleanDestinationPhotos) };
  } catch { return null; }
  finally { clearTimeout(timer); }
};
