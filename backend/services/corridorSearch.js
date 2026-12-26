// Exact, ordered corridor matching. It identifies catalog records, not live service.
export function parsePlace(value) {
  if (typeof value !== 'string') return null;
  const place = value.trim().replace(/\s+/g, ' ');
  return place.length >= 2 && place.length <= 80 && !/[\u0000-\u001f\u007f]/.test(place) ? place : null;
}
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
const canonical = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN') : '';
export function travelsForward(route, from, to) {
  const sequence = [route?.origin?.name, ...(Array.isArray(route?.stops) ? route.stops : []), route?.destination?.name].map(canonical);
  const start = sequence.indexOf(canonical(from));
  return start >= 0 && sequence.findIndex((name, index) => index > start && name === canonical(to)) > start;
}
export function publicCorridorRecord(route) {
  return {
    id: String(route._id),
    mode: typeof route.mode === 'string' ? route.mode : null,
    operator: typeof route.operator === 'string' ? route.operator : null,
    origin: typeof route.origin?.name === 'string' ? route.origin.name : null,
    destination: typeof route.destination?.name === 'string' ? route.destination.name : null,
    stops: Array.isArray(route.stops) ? route.stops.filter(stop => typeof stop === 'string').slice(0, 50) : [],
    source: typeof route.source === 'string' ? route.source : null,
    lastChecked: route.lastChecked || null
  };
}
