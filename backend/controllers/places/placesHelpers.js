const DISTRICT_COORDS = {
  dehradun: [30.3165, 78.0322],
  haridwar: [29.9457, 78.1642],
  rishikesh: [30.0869, 78.2676],
  chamoli: [30.2937, 79.5603],
  rudraprayag: [30.2858, 78.9811],
  uttarkashi: [30.7268, 78.4354],
  tehri: [30.3926, 78.4800],
  pauri: [30.1500, 78.7800],
  nainital: [29.3919, 79.4542],
  almora: [29.5971, 79.6591],
  pithoragarh: [29.5829, 80.2182],
  bageshwar: [29.8377, 79.7711],
  champawat: [29.3347, 80.0911],
  'udham singh nagar': [28.9800, 79.5000]
};

export function resolveCoords(item) {
  if (item.location && Array.isArray(item.location.coordinates) && item.location.coordinates.length === 2) {
    return { lat: item.location.coordinates[1], lng: item.location.coordinates[0] };
  }
  if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
    return { lat: item.latitude, lng: item.longitude };
  }
  if (typeof item.lat === 'number' && typeof item.lng === 'number') {
    return { lat: item.lat, lng: item.lng };
  }
  const locStr = `${item.district || ''} ${item.city || ''} ${item.address || ''} ${item.name || ''} ${item.title || ''}`.toLowerCase();
  for (const [dist, coords] of Object.entries(DISTRICT_COORDS)) {
    if (locStr.includes(dist)) {
      return { lat: coords[0], lng: coords[1] };
    }
  }
  return { lat: 30.0667, lng: 79.0193 };
}

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 999;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
