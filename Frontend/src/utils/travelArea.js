const clean = v => typeof v === 'string' ? v.trim().toLocaleLowerCase() : '';
export function geoPoint(value) {
  const coords = value?.coordinates;
  if (!Array.isArray(coords) || coords.length !== 2) return null;
  const [lng, lat] = coords;
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !(lat === 0 && lng === 0) ? [lat, lng] : null;
}
export function areaDistance(a, b) {
  if (!a || !b) return null;
  const rad = Math.PI / 180, dlat = (b[0] - a[0]) * rad, dlng = (b[1] - a[1]) * rad;
  const h = Math.sin(dlat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dlng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}
// No district-only matching: a district can cover distant mountain valleys.
export function belongsToArea(item, area, radiusKm = 25) {
  if (!area) return true;
  // Mountains close in a straight line may be in a different district or valley.
  // Exclude explicit district conflicts rather than implying local access.
  if (clean(area.district) && clean(item.district) && clean(area.district) !== clean(item.district)) return false;
  const from = geoPoint(area.location), to = geoPoint(item.mapLocation || item.location);
  if (from && to) return areaDistance(from, to) <= radiusKm;
  const name = clean(area.name);
  const city = Object.hasOwn(item, 'sourceCity') ? item.sourceCity : item.city;
  return !!name && [city, item.name, item.title].some(v => clean(v) === name);
}
export function localItems(items, area) { return area ? items.filter(item => belongsToArea(item, area)) : items; }

// Wider-region suggestions must share a district and never duplicate local matches.
export function widerDistrictItems(items, area) {
  if (!area || !clean(area.district)) return [];
  return items.filter(item => clean(item.district) === clean(area.district) && !belongsToArea(item, area));
}
