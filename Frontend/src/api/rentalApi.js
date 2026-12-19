import api from './api';

const TWO_WHEELER_FALLBACKS = [
  '/assets/rentals/dhanaulti-royal-enfield-himalayan/cover.jpg',
  '/assets/rentals/srinagar-honda-activa-6g/cover.jpg',
  '/assets/rentals/pithoragarh-royal-enfield-classic-350/cover.jpg',
  '/assets/rentals/lansdowne-honda-activa-5g/cover.jpg',
];

const SCOOTER_FALLBACKS = [
  '/assets/rentals/srinagar-honda-activa-6g/cover.jpg',
  '/assets/rentals/lansdowne-honda-activa-5g/cover.jpg',
  '/assets/rentals/bhimtal-vespa-zx-125/cover.jpg',
];

const SUV_FALLBACKS = [
  '/assets/rentals/srinagar-mahindra-thar/cover.jpg',
  '/assets/rentals/ranikhet-mahindra-scorpio/cover.jpg',
  '/assets/rentals/tehri-mahindra-xuv700/cover.jpg',
];

const CAR_FALLBACKS = [
  '/assets/rentals/nainital-toyota-innova-crysta/cover.jpg',
  '/assets/rentals/haldwani-maruti-suzuki-dzire/cover.jpg',
  '/assets/rentals/mussoorie-tata-nexon/cover.jpg',
];

const pickDeterministic = (list, seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return list[hash % list.length];
};

export const getVehiclePlaceholder = (name = '', type = '') => {
  const combined = `${name} ${type}`.toLowerCase();
  if (/activa|scooter|jupiter|vespa|fascino|ntorq|access|burgman/.test(combined)) {
    return pickDeterministic(SCOOTER_FALLBACKS, combined);
  }
  if (/bike|motorcycle|enfield|himalayan|classic|bullet|pulsar|duke|apache|splendor|xpulse|mt-15|r15/.test(combined)) {
    return pickDeterministic(TWO_WHEELER_FALLBACKS, combined);
  }
  if (/suv|thar|scorpio|fortuner|safari|harrier|xuv|bolero|duster/.test(combined)) {
    return pickDeterministic(SUV_FALLBACKS, combined);
  }
  return pickDeterministic(CAR_FALLBACKS, combined);
};

export const getVehicleImage = (vehicle, fallback) => {
  if (!vehicle) return fallback || getVehiclePlaceholder();
  if (typeof vehicle === 'string') return vehicle;
  if (vehicle.image?.url) return vehicle.image.url;
  if (vehicle.coverImage?.url) return vehicle.coverImage.url;
  if (vehicle.image && typeof vehicle.image === 'string') return vehicle.image;
  return fallback || getVehiclePlaceholder(vehicle.name, vehicle.type);
};


export const getRentals = async (params = {}) => {
  const response = await api.get('/rentals', { params });
  if (response.data && response.data.success && Array.isArray(response.data.data)) {
    const flattened = [];
    response.data.data.forEach(biz => {
      const displayLocation = biz.displayLocation || `${biz.city || ''}${biz.city && biz.district ? ', ' : ''}${biz.district || 'Uttarakhand'}`;
      
      if (biz.vehicles && Array.isArray(biz.vehicles) && biz.vehicles.length > 0) {
        biz.vehicles.forEach((v, index) => {
          let rawUrl = v.image?.url || (typeof v.image === 'string' ? v.image : null);
          if (!rawUrl || typeof rawUrl !== 'string' || (!rawUrl.startsWith('http') && !rawUrl.startsWith('/assets/'))) {
            rawUrl = (biz.images && biz.images[0]?.url) || (biz.coverImage?.url) || getVehiclePlaceholder(v.name || biz.name, v.type || biz.category);
          }

          const dailyPrice = v.pricePerDay || biz.pricePerDay || biz.price?.amount || null;

          flattened.push({
            ...biz,
            ...v,
            id: biz._id || biz.id,
            _id: biz._id || biz.id,
            compositeId: `${biz._id || biz.id}_${index}`,
            slug: biz.slug,
            name: v.name || biz.name,
            vehicleName: v.name,
            businessName: biz.businessName || biz.name,
            price: dailyPrice ? { amount: dailyPrice, currency: 'INR', unit: 'day', provenance: 'VERIFIED' } : { amount: null, provenance: 'UNKNOWN' },
            pricePerDay: dailyPrice,
            priceDisplay: dailyPrice ? `₹${dailyPrice.toLocaleString('en-IN')}/day` : 'Price not verified',
            type: v.type || biz.type || biz.category,
            category: v.category || biz.category || 'Vehicle Rental',
            city: biz.city,
            district: biz.district,
            location: displayLocation,
            displayLocation,
            available: true,
            coverImage: { url: rawUrl },
            image: rawUrl,
            images: [{ url: rawUrl }],
            rating: biz.rating || null,
            reviewsCount: biz.reviewsCount || 0,
            isVerified: biz.isVerified !== false,
            isPartnerListing: biz.isPartnerListing || false,
            partnerListingId: biz.partnerListingId || null
          });
        });
      } else {
        const rawUrl = (biz.images && biz.images[0]?.url) || 
                       (typeof biz.images?.[0] === 'string' ? biz.images[0] : null) || 
                       (Array.isArray(biz.photos) && biz.photos[0]) || 
                       biz.coverImage?.url || 
                       (typeof biz.image === 'string' ? biz.image : biz.image?.url) ||
                       getVehiclePlaceholder(biz.name || biz.title, biz.category);
        const dailyPrice = biz.pricePerDay || biz.pricingDetails?.pricePerDay || biz.pricing?.amount || biz.price?.amount || null;

        flattened.push({
          ...biz,
          id: biz._id || biz.id,
          _id: biz._id || biz.id,
          compositeId: `${biz._id || biz.id}_0`,
          name: biz.name || biz.title || 'Rental Vehicle',
          vehicleName: biz.vehicleName || biz.title || biz.name || 'Rental Vehicle',
          title: biz.title || biz.name,
          businessName: biz.businessName || biz.name || biz.title,
          location: displayLocation,
          displayLocation,
          price: dailyPrice ? { amount: dailyPrice, currency: 'INR', unit: 'day', provenance: 'VERIFIED' } : { amount: null, provenance: 'UNKNOWN' },
          pricePerDay: dailyPrice,
          priceDisplay: dailyPrice ? `Starts ₹${dailyPrice.toLocaleString('en-IN')}/day` : 'Price not verified',
          coverImage: { url: rawUrl },
          image: rawUrl,
          images: [{ url: rawUrl }],
          rating: biz.rating || null,
          reviewsCount: biz.reviewsCount || 0,
          isVerified: biz.isVerified !== false,
          isPartnerListing: biz.isPartnerListing || true
        });
      }
    });
    response.data.data = flattened;
    return response.data;
  }

  return {
    success: false,
    data: [],
    count: 0,
    message: response.data?.message || 'Failed to fetch verified rentals'
  };
};

export const getRentalById = async (id) => {
  const cleanId = String(id).split('_')[0];
  const response = await api.get(`/rentals/${cleanId}`);
  return response.data;
};

export const createRental = async (data) => {
  const response = await api.post('/rentals', data);
  return response.data;
};

export const updateRental = async (id, data) => {
  const response = await api.put(`/rentals/${id}`, data);
  return response.data;
};

export const deleteRental = async (id) => {
  const response = await api.delete(`/rentals/${id}`);
  return response.data;
};

export default {
  getRentals,
  getRentalById,
  createRental,
  updateRental,
  deleteRental,
  getVehiclePlaceholder
};
