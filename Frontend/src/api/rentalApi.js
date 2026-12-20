import api from './api';
import { vehiclePrice } from '../utils/rentalSearch';
import { getEntityPlaceholderSvg } from '../utils/imageHelpers';

export const getVehiclePlaceholder = (name = '', type = '') => {
  return getEntityPlaceholderSvg({ name: name || 'Rental Vehicle', category: type || 'Vehicle' });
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
  const response = await api.get('/rentals', { params, timeout: 15000 });
  if (response.data && response.data.success && Array.isArray(response.data.data)) {
    const flattened = [];
    response.data.data.forEach(biz => {
      const displayLocation = biz.displayLocation || `${biz.city || ''}${biz.city && biz.district ? ', ' : ''}${biz.district || 'Uttarakhand'}`;
      
      if (biz.vehicles && Array.isArray(biz.vehicles) && biz.vehicles.length > 0) {
        biz.vehicles.forEach((v, index) => {
          let rawUrl = v.image?.url || (typeof v.image === 'string' ? v.image : null);
          if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.startsWith('http')) {
            // A provider's cover might show a different vehicle in their fleet.
            rawUrl = ''; 
          }

          const vehicleRate = vehiclePrice(v, biz);
          const dailyPrice = vehicleRate.unit === 'day' ? vehicleRate.amount : null;

          flattened.push({
            ...biz,
            ...v,
            id: biz._id || biz.id,
            _id: biz._id || biz.id,
            compositeId: `${biz._id || biz.id}_${index}`,
            slug: biz.slug,
            name: v.name || biz.name,
            vehicleName: v.name,
            photoInfo: typeof v.image === 'object' ? v.image : null,
            businessName: biz.businessName || biz.name,
            price: { ...vehicleRate, currency: biz.price?.currency || 'INR' },
            pricePerDay: dailyPrice,
            priceDisplay: dailyPrice ? `₹${dailyPrice.toLocaleString('en-IN')}/day` : 'Price not verified',
            type: v.type || biz.type || biz.category,
            category: v.category || biz.category || 'Vehicle Rental',
            city: biz.city,
            district: biz.district,
            mapLocation: biz.location,
            location: displayLocation,
            displayLocation,
            available: null,
            coverImage: { url: rawUrl },
            image: rawUrl,
            images: [{ url: rawUrl }],
            rating: biz.rating || null,
            reviewsCount: biz.reviewsCount || 0,
            isVerified: biz.isVerified === true,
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
          mapLocation: biz.location,
          location: displayLocation,
          displayLocation,
          price: dailyPrice ? { amount: dailyPrice, currency: 'INR', unit: biz.isPartnerListing ? (biz.price?.unit || 'custom') : 'day', provenance: biz.price?.provenance || 'UNKNOWN' } : { amount: null, provenance: 'UNKNOWN' },
          pricePerDay: dailyPrice,
          priceDisplay: dailyPrice ? `Starts ₹${dailyPrice.toLocaleString('en-IN')}/day` : 'Price not verified',
          coverImage: { url: rawUrl },
          image: rawUrl,
          images: [{ url: rawUrl }],
          rating: biz.rating || null,
          reviewsCount: biz.reviewsCount || 0,
          isVerified: biz.isVerified === true,
          isPartnerListing: biz.isPartnerListing === true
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
  const response = await api.patch(`/rentals/${id}`, data);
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
