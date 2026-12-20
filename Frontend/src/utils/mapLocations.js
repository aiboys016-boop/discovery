import Fuse from 'fuse.js/basic';
import { isValidCoord } from './mapConfig.js';
const text = value => typeof value === 'string' ? value.trim() : '';
export function normalizeMapLocation(raw, type) {
  const coordinate = (raw.mapLocation || raw.location)?.coordinates;
  if (!Array.isArray(coordinate) || coordinate.length !== 2) return null;
  const coords = [coordinate[1], coordinate[0]];
  if (!isValidCoord(coords)) return null;
  const id = raw._id || raw.id || raw.slug;
  if (!id) return null;
  const route = { destination: 'destinations', spiritual: 'spiritual', activity: 'activities', stay: 'stays', rental: 'rentals' }[type];
  if (!route) return null;
  const slug = raw.isPartnerListing ? id : (raw.slug || id);
  return { id: `${type}:${id}`, rawId: String(id), name: text(raw.businessName && type === 'rental' ? raw.businessName : raw.name || raw.title) || 'Unnamed listing', type, categoryLabel: text(raw.category) || type, district: text(raw.district), city: text(raw.city), region: text(raw.region), coordinates: coords, isApproximate: text(raw.locationSource).toUpperCase().startsWith('APPROXIMATE'), image: raw.coverImage?.url || (typeof raw.image === 'string' ? raw.image : raw.image?.url) || raw.images?.[0]?.url || '', description: text(raw.shortDescription || raw.description), link: `/${route}/${encodeURIComponent(slug)}` };
}
export function createMapSearch(locations) {
  return new Fuse(locations, { keys: [{name:'name',weight:3}, {name:'city',weight:2}, {name:'district',weight:2}, {name:'region',weight:1}, {name:'categoryLabel',weight:1}], threshold: 0.28, ignoreLocation: true });
}
export function filterMapLocations(locations, query, category, searchIndex) {
  const q = String(query || '').trim().toLowerCase();
  // Short inputs use literal matching to avoid noisy, unrelated fuzzy results.
  const found = !q ? locations : q.length < 3 ? locations.filter(loc => [loc.name, loc.city, loc.district, loc.region, loc.categoryLabel].some(value => String(value || '').toLowerCase().includes(q))) : (searchIndex || createMapSearch(locations)).search(q).map(result => result.item);
  return found.filter(loc => category === 'all' || loc.type === category);
}

/** Great-circle distance in kilometres, not a road route. */
export function straightLineKm(from, to) {
  if (!Array.isArray(from) || !Array.isArray(to) || from.length !== 2 || to.length !== 2 || ![...from, ...to].every(Number.isFinite) || Math.abs(from[0]) > 90 || Math.abs(to[0]) > 90 || Math.abs(from[1]) > 180 || Math.abs(to[1]) > 180) return null;
  const radians = value => value * Math.PI / 180;
  const lat1 = radians(from[0]);
  const lat2 = radians(to[0]);
  const dLat = lat2 - lat1;
  const dLng = radians(to[1] - from[1]);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)));
}
export function refineMapLocations(locations, district, nearestFrom) {
  const results = district ? locations.filter(place => place.district?.trim().toLocaleLowerCase() === district.trim().toLocaleLowerCase()) : locations;
  if (!nearestFrom) return results;
  return [...results].sort((a,b) => (straightLineKm(nearestFrom, a.coordinates) ?? Infinity) - (straightLineKm(nearestFrom, b.coordinates) ?? Infinity));
}
