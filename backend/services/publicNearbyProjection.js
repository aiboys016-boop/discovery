// Public nearby endpoints must never serialize arbitrary database documents.
// Deliberately exclude contact details, user/owner IDs, verification flags,
// prices, reviews, availability, media and exact coordinates pending review.
const TEXT_FIELDS = ['name', 'slug', 'city', 'district', 'region', 'category', 'shortDescription'];
const ALLOWED_CATEGORIES = ['nearbyDestinations', 'nearbyStays', 'nearbyRentals', 'nearbyGuides', 'nearbyActivities', 'nearbySpiritual', 'nearbyCulture', 'recommendedExperiences'];

function projectRecord(item, radiusKm) {
  if (!item || typeof item !== 'object' || item.isActive === false) return null;
  if (typeof item.status === 'string' && ['inactive', 'pending', 'rejected', 'suspended', 'draft', 'deleted', 'archived'].includes(item.status.toLowerCase())) return null;
  if (Number.isFinite(item.distanceKm) && (item.distanceKm < 0 || item.distanceKm > radiusKm)) return null;
  const result = {};
  if (item._id != null) result._id = String(item._id);
  for (const key of TEXT_FIELDS) if (typeof item[key] === 'string') result[key] = item[key];
  if (Number.isFinite(item.distanceKm) && item.distanceKm >= 0) {
    result.distanceKm = item.distanceKm;
    result.distanceText = `${item.distanceKm} km away (straight line)`;
  } else {
    result.distanceKm = null;
    result.distanceText = 'Distance not available';
  }
  if (typeof item.experienceType === 'string' && ['Destination', 'Activity', 'Spiritual', 'Culture'].includes(item.experienceType)) result.experienceType = item.experienceType;
  if (typeof item.isMatchingInterest === 'boolean') result.isMatchingInterest = item.isMatchingInterest;
  return result;
}

export function projectNearbyResults(results, radiusKm) {
  return Object.fromEntries(ALLOWED_CATEGORIES.map(key => [key, (Array.isArray(results?.[key]) ? results[key] : []).map(item => projectRecord(item, radiusKm)).filter(Boolean)]));
}
