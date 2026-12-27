const lower = value => typeof value === 'string' ? value.toLowerCase().trim() : '';
export function rentalCategory(item) {
  const value = [item.type, item.vehicleName, item.name].map(lower).join(' ');
  if (/scoot|activa|jupiter|ntorq/.test(value)) return 'scooter';
  if (/motorcycle|motorbike|bike|royal enfield|himalayan|apache|cruiser/.test(value)) return 'bike';
  if (/tempo|travell?er|van/.test(value)) return 'van';
  if (/suv|4x4|thar|bolero/.test(value)) return 'suv';
  if (/car|sedan|hatchback/.test(value)) return 'car';
  return 'other';
}
export function dailyPrice(item) {
  const unit = item.price?.unit;
  const amount = Number(item.price?.amount ?? item.pricePerDay);
  return Number.isFinite(amount) && amount > 0 && (!unit || unit === 'day') ? amount : null;
}
export function filterRentals(items, { query = '', category = 'all', maxPrice = '', sort = 'recommended' } = {}) {
  const q = lower(query);
  const max = Number(maxPrice);
  const filtered = items.filter(item => {
    const matches = !q || [item.name, item.businessName, item.city, item.district, item.type, item.category, item.address].some(field => lower(field).includes(q));
    const price = dailyPrice(item);
    return matches && (category === 'all' || rentalCategory(item) === category) && (!maxPrice || (price !== null && price <= max));
  });
  if (sort === 'recommended') return filtered;
  return [...filtered].sort((a, b) => {
    if (sort === 'name') return String(a.name || '').localeCompare(String(b.name || ''));
    const x = dailyPrice(a), y = dailyPrice(b);
    if (x === null) return y === null ? 0 : 1;
    if (y === null) return -1;
    return sort === 'price-high' ? y - x : x - y;
  });
}

// A fleet's minimum price is not necessarily the rate for every vehicle.
export function vehiclePrice(vehicle, business) {
  if (business.isPartnerListing) {
    const amount = Number(business.price?.amount);
    return Number.isFinite(amount) && amount > 0 ? { amount, unit: business.price?.unit || 'custom', provenance: business.price?.provenance || 'UNKNOWN' } : { amount: null, provenance: 'UNKNOWN' };
  }
  const amount = Number(vehicle.pricePerDay);
  return Number.isFinite(amount) && amount > 0 ? { amount, unit: 'day', provenance: 'UNKNOWN' } : { amount: null, provenance: 'UNKNOWN' };
}

// Interleave providers in default order, without changing explicit sorts.
export function diversifyProviders(items) {
  const groups = new Map();
  items.forEach((item, index) => {
    const key = item.id || item._id || item.businessName?.trim().toLowerCase() || `unknown-${index}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  const result = [];
  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const group of groups.values()) {
      if (group.length) { result.push(group.shift()); remaining = true; }
    }
  }
  return result;
}
