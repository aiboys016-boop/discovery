import Destination from '../models/Destination.js';
import Stay from '../models/Stay.js';
import Rental from '../models/Rental.js';
import PartnerListing from '../models/PartnerListing.js';
import Activity from '../models/Activity.js';
import Spiritual from '../models/Spiritual.js';
import Culture from '../models/Culture.js';
import googlePlacesService from '../services/googlePlacesService.js';
import livePlacePhotoService from '../services/livePlacePhotoService.js';
import { validateImageBelongsToEntity, getEntityPlaceholderSvg } from '../utils/imageValidator.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { resolveCoords } from './places/placesHelpers.js';
export { getNearbyPlaces } from './places/placesNearby.js';

/**
 * @desc   Search verified places across MongoDB (Destinations, Stays, Rentals, Activities, Spiritual)
 * @route  GET /api/places/search
 * @access Public
 */
export const searchPlaces = async (req, res, next) => {
  try {
    const { query, q, lat, lng, radius } = req.query;
    const searchQuery = query || q;

    if (!searchQuery) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    const clean = searchQuery.trim();
    const cleanLower = clean.toLowerCase();
    const cacheKey = `places:search:db:${cleanLower}:${lat || ''}:${lng || ''}:${radius || ''}`;

    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.status(200).json({ ...cached, fromCache: true });
    }

    const searchRegex = new RegExp(clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    // ─── Query Real Database Records in Parallel ───
    const [destDocs, stayDocs, rentalDocs, partnerDocs, actDocs, spirDocs, cultDocs] = await Promise.allSettled([
      // 1. Destinations
      Destination.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { region: searchRegex },
          { highlights: searchRegex }
        ]
      }).limit(8).lean(),

      // 2. Stays
      Stay.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { city: searchRegex },
          { category: searchRegex }
        ]
      }).limit(6).lean(),

      // 3. Rentals
      Rental.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { city: searchRegex },
          { category: searchRegex },
          { 'vehicles.name': searchRegex }
        ]
      }).limit(6).lean(),

      // 4. Active Partner Listings (Stays & Rentals)
      PartnerListing.find({
        status: { $in: ['ACTIVE', 'VERIFIED'] },
        $or: [
          { title: searchRegex },
          { district: searchRegex },
          { city: searchRegex },
          { category: searchRegex }
        ]
      }).limit(8).lean(),

      // 5. Activities & Treks
      Activity.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { category: searchRegex }
        ]
      }).limit(6).lean(),

      // 6. Spiritual Places & Temples
      Spiritual.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { deity: searchRegex }
        ]
      }).limit(6).lean(),

      // 7. Culture & Heritage
      Culture.find({
        $or: [
          { name: searchRegex },
          { district: searchRegex },
          { category: searchRegex }
        ]
      }).limit(4).lean()
    ]);

    const verified = [];

    // Format Destinations
    if (destDocs.status === 'fulfilled' && Array.isArray(destDocs.value)) {
      destDocs.value.forEach(d => {
        const coords = resolveCoords(d);
        verified.push({
          place_id: d._id.toString(),
          slug: d.slug,
          name: d.name,
          category: 'Verified Destination',
          type: 'destination',
          isVerified: true,
          pinColor: 'green',
          address: `${d.district || 'Uttarakhand'}, India`,
          district: d.district,
          location: coords,
          rating: d.rating || 4.8,
          price: d.startingPrice ? `₹${d.startingPrice}` : 'Free entry',
          image: d.coverImage?.url || (Array.isArray(d.images) && d.images[0]?.url) || (typeof d.coverImage === 'string' ? d.coverImage : null) || 'https://images.unsplash.com/photo-1542157675-99d949ad5f23?auto=format&fit=crop&w=800&q=80',
          description: d.description?.slice(0, 160) || d.shortDescription || '',
          link: `/destinations/${d.slug}`
        });
      });
    }

    // Format Stays
    if (stayDocs.status === 'fulfilled' && Array.isArray(stayDocs.value)) {
      stayDocs.value.forEach(s => {
        const coords = resolveCoords(s);
        const priceAmount = s.price?.amount || s.pricePerNight;
        verified.push({
          place_id: s._id.toString(),
          slug: s.slug || s._id.toString(),
          name: s.name,
          category: s.category || 'Homestay / Resort',
          type: 'stay',
          isVerified: true,
          pinColor: 'amber',
          address: `${s.city ? `${s.city}, ` : ''}${s.district || 'Uttarakhand'}`,
          district: s.district,
          location: coords,
          rating: s.rating || 4.8,
          price: priceAmount ? `₹${priceAmount}/night` : 'Price on request',
          image: s.images?.[0]?.url || (typeof s.image === 'string' ? s.image : s.image?.url) || 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=800&q=80',
          description: s.shortDescription || s.description?.slice(0, 160) || 'Verified Himalayan stay in Uttarakhand.',
          link: `/stays/${s.slug || s._id}`
        });
      });
    }

    // Format Rentals
    if (rentalDocs.status === 'fulfilled' && Array.isArray(rentalDocs.value)) {
      rentalDocs.value.forEach(r => {
        const coords = resolveCoords(r);
        const lowestPrice = Array.isArray(r.vehicles) && r.vehicles.length > 0
          ? Math.min(...r.vehicles.map(v => v.pricePerDay).filter(Boolean))
          : null;
        verified.push({
          place_id: r._id.toString(),
          slug: r.slug || r._id.toString(),
          name: r.name,
          category: r.category || 'Vehicle Rental',
          type: 'rental',
          isVerified: true,
          pinColor: 'blue',
          address: `${r.city ? `${r.city}, ` : ''}${r.district || 'Uttarakhand'}`,
          district: r.district,
          location: coords,
          rating: r.rating || 4.9,
          price: lowestPrice ? `From ₹${lowestPrice}/day` : 'Daily rental',
          image: r.images?.[0]?.url || r.vehicles?.[0]?.image?.url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
          description: r.description?.slice(0, 160) || 'Verified mountain bike and car rental provider.',
          link: `/rentals`
        });
      });
    }

    // Format Partner Listings (Stays & Rentals)
    if (partnerDocs.status === 'fulfilled' && Array.isArray(partnerDocs.value)) {
      partnerDocs.value.forEach(pl => {
        const coords = resolveCoords(pl);
        const isStay = ['Stay', 'stay', 'Homestay', 'homestay', 'Hotel', 'hotel'].includes(pl.listingType);
        verified.push({
          place_id: pl._id.toString(),
          slug: pl.slug || pl._id.toString(),
          name: pl.title,
          category: pl.category || (isStay ? 'Homestay' : 'Vehicle Rental'),
          type: isStay ? 'stay' : 'rental',
          isVerified: true,
          pinColor: isStay ? 'amber' : 'blue',
          address: `${pl.city ? `${pl.city}, ` : ''}${pl.district || 'Uttarakhand'}`,
          district: pl.district,
          location: coords,
          rating: 4.9,
          price: pl.pricing?.amount ? `₹${pl.pricing.amount}/${pl.pricing.unit || (isStay ? 'night' : 'day')}` : 'Verified Price',
          image: pl.images?.[0]?.url || (typeof pl.images?.[0] === 'string' ? pl.images[0] : null) || (isStay ? 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=800&q=80' : 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'),
          description: pl.description?.slice(0, 160) || 'Verified Himalayan partner listing.',
          link: isStay ? `/stays/${pl.slug || pl._id}` : `/rentals`
        });
      });
    }

    // Format Activities
    if (actDocs.status === 'fulfilled' && Array.isArray(actDocs.value)) {
      actDocs.value.forEach(a => {
        const coords = resolveCoords(a);
        verified.push({
          place_id: a._id.toString(),
          slug: a.slug || a._id.toString(),
          name: a.name,
          category: a.category || 'Adventure Activity',
          type: 'activity',
          isVerified: true,
          pinColor: 'purple',
          address: `${a.district || 'Uttarakhand'}, India`,
          district: a.district,
          location: coords,
          rating: a.rating || 4.8,
          price: a.price?.amount ? `₹${a.price.amount}` : 'Activity guide',
          image: a.images?.[0]?.url || (typeof a.image === 'string' ? a.image : a.image?.url) || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
          description: a.description?.slice(0, 160) || 'Authentic mountain adventure & trek experience.',
          link: `/activities`
        });
      });
    }

    // Format Spiritual Places
    if (spirDocs.status === 'fulfilled' && Array.isArray(spirDocs.value)) {
      spirDocs.value.forEach(s => {
        const coords = resolveCoords(s);
        verified.push({
          place_id: s._id.toString(),
          slug: s.slug || s._id.toString(),
          name: s.name,
          category: 'Spiritual Shrine',
          type: 'spiritual',
          isVerified: true,
          pinColor: 'amber',
          address: `${s.district || 'Uttarakhand'}, India`,
          district: s.district,
          location: coords,
          rating: s.rating || 4.9,
          price: 'Sacred darshan',
          image: s.coverImage?.url || s.image?.url || 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
          description: s.significance || s.description?.slice(0, 160) || 'Revered ancient temple and spiritual heritage site.',
          link: `/spiritual/${s.slug || s._id}`
        });
      });
    }

    // Format Culture
    if (cultDocs.status === 'fulfilled' && Array.isArray(cultDocs.value)) {
      cultDocs.value.forEach(c => {
        const coords = resolveCoords(c);
        verified.push({
          place_id: c._id.toString(),
          slug: c.slug || c._id.toString(),
          name: c.name,
          category: 'Culture & Heritage',
          type: 'culture',
          isVerified: true,
          pinColor: 'stone',
          address: `${c.district || 'Uttarakhand'}, India`,
          district: c.district,
          location: coords,
          rating: c.rating || 4.7,
          price: 'Cultural discovery',
          image: c.coverImage?.url || c.image?.url || 'https://images.unsplash.com/photo-1594818898109-44d17d5a15bd?auto=format&fit=crop&w=800&q=80',
          description: c.description?.slice(0, 160) || 'Pahadi heritage and authentic cultural tradition.',
          link: `/culture`
        });
      });
    }

    const responsePayload = {
      success: true,
      query: clean,
      count: verified.length,
      verifiedCount: verified.length,
      aiDiscoveriesCount: 0,
      verified,
      aiDiscoveries: [],
      data: verified
    };

    // Cache database search results for 10 minutes (600s)
    await cacheSet(cacheKey, responsePayload, 600);

    return res.status(200).json(responsePayload);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get place details (photos, live reviews, opening hours)
 * @route  GET /api/places/details
 * @access Public
 */
export const getPlaceDetails = async (req, res, next) => {
  try {
    const { placeId, name } = req.query;

    if (!placeId && !name) {
      return res.status(400).json({
        success: false,
        error: 'Either placeId or name is required'
      });
    }

    // Try finding in Destination first
    if (placeId) {
      const dest = await Destination.findById(placeId).lean().catch(() => null);
      if (dest) {
        return res.status(200).json({
          success: true,
          data: {
            place_id: dest._id.toString(),
            name: dest.name,
            formatted_address: `${dest.district || 'Uttarakhand'}, India`,
            rating: dest.rating || 4.8,
            user_ratings_total: 350,
            location: resolveCoords(dest),
            photos: Array.isArray(dest.images) && dest.images.length > 0 ? dest.images.map(img => img.url) : [dest.coverImage?.url].filter(Boolean),
            description: dest.description || dest.shortDescription
          }
        });
      }

      const stay = await Stay.findById(placeId).lean().catch(() => null);
      if (stay) {
        return res.status(200).json({
          success: true,
          data: {
            place_id: stay._id.toString(),
            name: stay.name,
            formatted_address: `${stay.city ? `${stay.city}, ` : ''}${stay.district || 'Uttarakhand'}, India`,
            rating: stay.rating || 4.8,
            user_ratings_total: stay.reviewCount || 45,
            location: resolveCoords(stay),
            photos: Array.isArray(stay.images) && stay.images.length > 0 ? stay.images.map(img => img.url) : [],
            description: stay.description || stay.shortDescription
          }
        });
      }
    }

    // Fallback to googlePlacesService if available
    const details = await googlePlacesService.getPlaceDetails({
      placeId,
      placeName: name
    });

    return res.status(200).json({
      success: true,
      is_live_google_api: googlePlacesService.hasApiKey(),
      data: details
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get live route directions & turn-by-turn navigation between waypoints
 * @route  GET /api/places/route
 * @access Public
 */
export const getRouteDirections = async (req, res, next) => {
  try {
    const { fromLat, fromLng, toLat, toLng, mode } = req.query;
    if (!fromLat || !fromLng || !toLat || !toLng) {
      return res.status(400).json({
        success: false,
        error: 'fromLat, fromLng, toLat, toLng are all required'
      });
    }

    const route = await googlePlacesService.getRouteDirections({
      fromLat: parseFloat(fromLat),
      fromLng: parseFloat(fromLng),
      toLat: parseFloat(toLat),
      toLng: parseFloat(toLng),
      mode: mode || 'drive'
    });

    return res.status(200).json({
      success: true,
      data: route
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get Places API integration status
 * @route  GET /api/places/status
 * @access Public
 */
export const getPlacesStatus = async (req, res) => {
  return res.status(200).json({
    success: true,
    has_api_key: googlePlacesService.hasApiKey(),
    provider: 'MongoDB Atlas Real Tourism Database',
    active_engine: 'Real Uttarakhand Mountain Database Engine',
    message: 'MongoDB Atlas collections (Destinations, Stays, Rentals, Activities, Spiritual) active.'
  });
};

/**
 * @desc   Fetch real high-resolution photograph and encyclopedia summary for any location
 * @route  GET /api/places/live-photo
 * @access Public
 */
export const getLivePhoto = async (req, res, next) => {
  try {
    const { name, q, address } = req.query;
    const query = name || q;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Place name is required' });
    }

    // Check DB first for authentic destination image
    const dest = await Destination.findOne({
      $or: [
        { name: new RegExp(`^${query}$`, 'i') },
        { slug: query.toLowerCase() }
      ]
    }).lean();

    if (dest) {
      const candidate = dest.coverImage?.url || (Array.isArray(dest.images) && dest.images[0]?.url) || (typeof dest.coverImage === 'string' ? dest.coverImage : null);
      if (candidate) {
        const check = validateImageBelongsToEntity(candidate, dest);
        if (check.valid) {
          return res.status(200).json({
            success: true,
            data: {
              imageUrl: candidate,
              thumbnailUrl: candidate,
              title: dest.name,
              summary: dest.shortDescription || dest.description?.slice(0, 160),
              source: 'Discovery Uttarakhand Database'
            }
          });
        }
      }

      // If no valid image for destination, return neutral entity placeholder
      const placeholder = getEntityPlaceholderSvg({ name: dest.name, category: 'Destination', slug: dest.slug });
      return res.status(200).json({
        success: true,
        data: {
          imageUrl: null,
          thumbnailUrl: null,
          placeholderUrl: placeholder,
          title: dest.name,
          summary: dest.shortDescription || dest.description?.slice(0, 160),
          source: 'Discovery Uttarakhand Database'
        }
      });
    }

    const photoData = await livePlacePhotoService.getPlacePhoto(query, address || '');
    return res.status(200).json({
      success: true,
      data: photoData
    });
  } catch (error) {
    next(error);
  }
};
