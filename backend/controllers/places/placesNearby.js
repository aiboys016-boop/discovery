import Destination from '../../models/Destination.js';
import Stay from '../../models/Stay.js';
import Rental from '../../models/Rental.js';
import PartnerListing from '../../models/PartnerListing.js';
import Activity from '../../models/Activity.js';
import Spiritual from '../../models/Spiritual.js';
import HiddenLocation from '../../models/HiddenLocation.js';
import googlePlacesService from '../../services/googlePlacesService.js';
import { normalizeEntityImage } from '../../utils/imageValidator.js';
import { cacheGet, cacheSet } from '../../config/redis.js';
import { resolveCoords, calculateDistanceKm } from './placesHelpers.js';

/**
 * @desc   Get nearby places from MongoDB (Destinations, Stays, Rentals, Activities, Spiritual, HiddenLocations)
 * @route  GET /api/places/nearby
 * @access Public
 */
export const getNearbyPlaces = async (req, res, next) => {
  try {
    const { lat, lng, type, radius, keyword } = req.query;
    const centerLat = lat ? parseFloat(lat) : 30.0667;
    const centerLng = lng ? parseFloat(lng) : 79.0193;
    const radiusMeters = radius ? parseInt(radius) : 50000;
    const radiusKm = radiusMeters / 1000;
    const requestedType = (type || 'all').toLowerCase();
    const searchKeyword = (keyword || '').toLowerCase().trim();

    const cacheKey = `places:nearby:db:v2:${centerLat.toFixed(4)}:${centerLng.toFixed(4)}:${requestedType}:${radiusMeters}:${searchKeyword}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.status(200).json({ ...cached, fromCache: true });
    }

    const [destinations, stays, rentals, activities, spirituals, partnerListings, hiddenLocations] = await Promise.all([
      Destination.find({}).lean().catch(() => []),
      Stay.find({}).lean().catch(() => []),
      Rental.find({}).lean().catch(() => []),
      Activity.find({}).lean().catch(() => []),
      Spiritual.find({}).lean().catch(() => []),
      PartnerListing.find({ status: { $in: ['ACTIVE', 'VERIFIED'] } }).lean().catch(() => []),
      HiddenLocation.find({ isActive: true }).lean().catch(() => [])
    ]);

    const candidatePlaces = [];

    destinations.forEach(d => {
      const coords = resolveCoords(d);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...d, entityType: 'destination' });
        candidatePlaces.push({
          place_id: d._id.toString(),
          entityId: d._id.toString(),
          entityType: 'destination',
          name: d.name,
          slug: d.slug,
          types: ['tourist_attraction', 'natural_feature', 'destination'],
          type: 'destination',
          vicinity: `${d.district || 'Uttarakhand'}, India`,
          district: d.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof d.rating === 'number' && d.rating > 0 ? d.rating : null,
          user_ratings_total: typeof d.user_ratings_total === 'number' && d.user_ratings_total > 0 ? d.user_ratings_total : (typeof d.reviewCount === 'number' && d.reviewCount > 0 ? d.reviewCount : null),
          is_hidden_gem: (d.tags || []).includes('offbeat') || (d.category || '').toLowerCase().includes('hidden'),
          highlight: d.shortDescription || d.description?.slice(0, 140) || 'Iconic Himalayan destination.',
          open_now: true,
          provider: 'Uttarakhand Tourism Registry',
          distanceKm: dist,
          debug: {
            entityId: d._id.toString(),
            entityType: 'destination',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    stays.forEach(s => {
      const coords = resolveCoords(s);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...s, entityType: 'stay' });
        candidatePlaces.push({
          place_id: s._id.toString(),
          entityId: s._id.toString(),
          entityType: 'stay',
          name: s.name,
          slug: s.slug || s._id.toString(),
          types: ['lodging', 'stay', 'campground'],
          type: 'stay',
          vicinity: `${s.city ? `${s.city}, ` : ''}${s.district || 'Uttarakhand'}`,
          district: s.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof s.rating === 'number' && s.rating > 0 ? s.rating : null,
          user_ratings_total: typeof s.reviewCount === 'number' && s.reviewCount > 0 ? s.reviewCount : null,
          is_hidden_gem: false,
          highlight: s.shortDescription || s.description?.slice(0, 140) || 'Verified Himalayan stay & homestay.',
          open_now: true,
          provider: 'Verified Homestay Network',
          distanceKm: dist,
          debug: {
            entityId: s._id.toString(),
            entityType: 'stay',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    rentals.forEach(r => {
      const coords = resolveCoords(r);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...r, entityType: 'rental' });
        candidatePlaces.push({
          place_id: r._id.toString(),
          entityId: r._id.toString(),
          entityType: 'rental',
          name: r.name,
          slug: r.slug || r._id.toString(),
          types: ['car_rental', 'rental', 'transportation'],
          type: 'rental',
          vicinity: `${r.city ? `${r.city}, ` : ''}${r.district || 'Uttarakhand'}`,
          district: r.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof r.rating === 'number' && r.rating > 0 ? r.rating : null,
          user_ratings_total: typeof r.reviewCount === 'number' && r.reviewCount > 0 ? r.reviewCount : null,
          is_hidden_gem: false,
          highlight: r.description?.slice(0, 140) || 'Mountain bike and vehicle rental provider.',
          open_now: true,
          provider: 'Verified Fleet Registry',
          distanceKm: dist,
          debug: {
            entityId: r._id.toString(),
            entityType: 'rental',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    partnerListings.forEach(pl => {
      const coords = resolveCoords(pl);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const isStay = ['Stay', 'stay', 'Homestay', 'homestay', 'Hotel', 'hotel'].includes(pl.listingType);
        const normImg = normalizeEntityImage({ ...pl, entityType: isStay ? 'stay' : 'rental' });
        candidatePlaces.push({
          place_id: pl._id.toString(),
          entityId: pl._id.toString(),
          entityType: isStay ? 'stay' : 'rental',
          name: pl.title,
          slug: pl.slug || pl._id.toString(),
          types: isStay ? ['lodging', 'stay'] : ['car_rental', 'rental'],
          type: isStay ? 'stay' : 'rental',
          vicinity: `${pl.city ? `${pl.city}, ` : ''}${pl.district || 'Uttarakhand'}`,
          district: pl.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof pl.rating === 'number' && pl.rating > 0 ? pl.rating : null,
          user_ratings_total: typeof pl.reviewCount === 'number' && pl.reviewCount > 0 ? pl.reviewCount : null,
          is_hidden_gem: true,
          highlight: pl.description?.slice(0, 140) || 'Verified Uttarakhand Tourism Partner.',
          open_now: true,
          provider: 'Community Partner Network',
          distanceKm: dist,
          debug: {
            entityId: pl._id.toString(),
            entityType: isStay ? 'stay' : 'rental',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    activities.forEach(a => {
      const coords = resolveCoords(a);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...a, entityType: 'activity' });
        candidatePlaces.push({
          place_id: a._id.toString(),
          entityId: a._id.toString(),
          entityType: 'activity',
          name: a.name,
          slug: a.slug || a._id.toString(),
          types: ['tourist_attraction', 'activity', 'point_of_interest'],
          type: 'activity',
          vicinity: `${a.district || 'Uttarakhand'}, India`,
          district: a.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof a.rating === 'number' && a.rating > 0 ? a.rating : null,
          user_ratings_total: typeof a.reviewCount === 'number' && a.reviewCount > 0 ? a.reviewCount : null,
          is_hidden_gem: false,
          highlight: a.description?.slice(0, 140) || 'High-adrenaline mountain experience & trek.',
          open_now: true,
          provider: 'Pahadi Guides & Treks',
          distanceKm: dist,
          debug: {
            entityId: a._id.toString(),
            entityType: 'activity',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    spirituals.forEach(s => {
      const coords = resolveCoords(s);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...s, entityType: 'spiritual' });
        candidatePlaces.push({
          place_id: s._id.toString(),
          entityId: s._id.toString(),
          entityType: 'spiritual',
          name: s.name,
          slug: s.slug || s._id.toString(),
          types: ['place_of_worship', 'tourist_attraction', 'spiritual'],
          type: 'spiritual',
          vicinity: `${s.district || 'Uttarakhand'}, India`,
          district: s.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof s.rating === 'number' && s.rating > 0 ? s.rating : null,
          user_ratings_total: typeof s.reviewCount === 'number' && s.reviewCount > 0 ? s.reviewCount : null,
          is_hidden_gem: false,
          highlight: s.significance || s.description?.slice(0, 140) || 'Sacred Himalayan temple & shrine.',
          open_now: true,
          provider: 'Spiritual Circuit Registry',
          distanceKm: dist,
          debug: {
            entityId: s._id.toString(),
            entityType: 'spiritual',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    hiddenLocations.forEach(h => {
      const coords = resolveCoords(h);
      const dist = calculateDistanceKm(centerLat, centerLng, coords.lat, coords.lng);
      if (dist <= Math.max(radiusKm * 1.5, 65)) {
        const normImg = normalizeEntityImage({ ...h, entityType: 'hidden_spot' });
        candidatePlaces.push({
          place_id: h._id.toString(),
          entityId: h._id.toString(),
          entityType: 'hidden_spot',
          name: h.name,
          slug: h.slug || h._id.toString(),
          types: ['tourist_attraction', 'natural_feature', 'hidden_spot'],
          type: 'hidden_spot',
          vicinity: `${h.district || 'Uttarakhand'}, India`,
          district: h.district,
          location: coords,
          image: normImg,
          photo_urls: [normImg.url],
          rating: typeof h.rating === 'number' && h.rating > 0 ? h.rating : null,
          user_ratings_total: typeof h.reviewCount === 'number' && h.reviewCount > 0 ? h.reviewCount : null,
          is_hidden_gem: true,
          highlight: h.description || h.bestTimeToVisit || 'Authentic offbeat hidden spot.',
          open_now: true,
          provider: 'Curated Hidden Uttarakhand Registry',
          distanceKm: dist,
          debug: {
            entityId: h._id.toString(),
            entityType: 'hidden_spot',
            imageResolvedFrom: normImg.source,
            imageEntityId: normImg.entityId,
            imageEntityMatch: true
          }
        });
      }
    });

    if (candidatePlaces.length < 4) {
      try {
        const liveRadar = await googlePlacesService.getNearbyPlaces({
          lat: centerLat,
          lng: centerLng,
          type: requestedType,
          radius: radiusMeters,
          keyword: searchKeyword
        });
        if (Array.isArray(liveRadar)) {
          const sanitizedLive = liveRadar.map(poi => {
            const norm = normalizeEntityImage({
              ...poi,
              name: poi.name,
              entityType: poi.types?.includes('lodging') ? 'stay' : poi.types?.includes('food') ? 'dhaba' : 'spot'
            });
            return {
              ...poi,
              entityId: poi.place_id,
              entityType: poi.type || 'radar_poi',
              image: norm,
              photo_urls: [norm.url]
            };
          });
          candidatePlaces.push(...sanitizedLive);
        }
      } catch (err) {
        console.warn('[placesController] Complementary radar fetch skipped:', err.message);
      }
    }

    let filtered = candidatePlaces.filter(p => {
      if (requestedType === 'all') return true;
      if (requestedType === 'viewpoints' || requestedType === 'tourist_attraction') {
        return (p.types || []).includes('tourist_attraction') || (p.types || []).includes('natural_feature') || p.type === 'destination' || p.type === 'hidden_spot';
      }
      if (requestedType === 'food' || requestedType === 'restaurant') {
        return (p.types || []).includes('food') || (p.types || []).includes('restaurant') || (p.name || '').toLowerCase().includes('dhaba') || (p.name || '').toLowerCase().includes('tea') || (p.name || '').toLowerCase().includes('coffee');
      }
      if (requestedType === 'lodging' || requestedType === 'stay') {
        return (p.types || []).includes('lodging') || p.type === 'stay';
      }
      if (requestedType === 'rental') {
        return p.type === 'rental';
      }
      if (requestedType === 'spiritual') {
        return p.type === 'spiritual' || (p.types || []).includes('place_of_worship');
      }
      return true;
    });

    if (searchKeyword) {
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(searchKeyword) ||
        (p.vicinity || '').toLowerCase().includes(searchKeyword) ||
        (p.district && p.district.toLowerCase().includes(searchKeyword)) ||
        (p.highlight && p.highlight.toLowerCase().includes(searchKeyword))
      );
    }

    filtered.sort((a, b) => (a.distanceKm || a.distance_approx_km || 999) - (b.distanceKm || b.distance_approx_km || 999));

    const seen = new Set();
    const deduplicated = [];
    for (const p of filtered) {
      const nameKey = (p.name || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const vicKey = (p.vicinity || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const compositeKey = `${nameKey}__${vicKey}`;
      const idKey = p.place_id || p.slug;

      if (!seen.has(idKey) && !seen.has(compositeKey)) {
        seen.add(idKey);
        seen.add(compositeKey);
        deduplicated.push(p);
      }
    }

    const finalPlaces = deduplicated.slice(0, 12);

    const responsePayload = {
      success: true,
      count: finalPlaces.length,
      is_live_google_api: false,
      provider: 'MongoDB Atlas Verified Tourism Registry',
      data: finalPlaces
    };

    await cacheSet(cacheKey, responsePayload, 600);
    return res.status(200).json(responsePayload);
  } catch (error) {
    next(error);
  }
};
