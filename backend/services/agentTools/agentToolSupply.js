import Destination from "../../models/Destination.js";
import Stay from "../../models/Stay.js";
import Guide from "../../models/Guide.js";
import Rental from "../../models/Rental.js";
import PartnerListing from "../../models/PartnerListing.js";
import WeatherAdapter from "../adapters/openMeteoAdapter.js";
import RoadAdvisoryAdapter from "../adapters/roadAdvisoryAdapter.js";
import TransitLiveAdapter from "../adapters/transitLiveAdapter.js";
import { mergeAllowlist } from "../agentSessionStore.js";
import { resolveDestination } from "../destinationResolver.js";
import { resolveLocation, findNearbyEntities } from "../locationService.js";
import { TOOL_TIMEOUT_MS, withTimeout, successResult, failureResult } from "./agentToolSchemas.js";

export async function getWeather(args) {
  const COORDS = {
    "kedarnath":[30.7352,79.0669],"badrinath":[30.7433,79.4935],"rishikesh":[30.0869,78.2676],
    "haridwar":[29.9457,78.1642],"nainital":[29.3919,79.4636],"mussoorie":[30.4548,78.0648],
    "dehradun":[30.3165,78.0322],"auli":[30.5218,79.5616],"gangotri":[30.9953,79.0776],
    "uttarkashi":[30.7268,78.4354],"almora":[29.5971,79.6466],"pithoragarh":[29.5832,80.2180],
    "chopta":[30.4167,79.25],"lansdowne":[29.8388,78.6869]
  };
  let lat = args.lat; let lon = args.lon;
  if (!lat || !lon) {
    const k = (args.location||"").toLowerCase().trim();
    const c = COORDS[k]; if (c) { lat=c[0]; lon=c[1]; } else { lat=30.0869; lon=78.2676; }
  }
  try {
    const envelope = await withTimeout(WeatherAdapter.getWeather(lat, lon, { name: args.location }), TOOL_TIMEOUT_MS, "getWeather");
    return successResult({ location: args.location, status: envelope.status, data: envelope.data,
      observedAt: envelope.observedAt, provenance: envelope.status||"UNKNOWN" }, envelope.status||"UNKNOWN",
      [{ source: envelope.source||"Open-Meteo", freshness: envelope.status, url: "https://open-meteo.com" }]);
  } catch {
    return successResult({ location: args.location, status: "UNAVAILABLE", data: null,
      message: "Weather data currently unavailable. Check local sources.", provenance: "UNAVAILABLE" }, "UNAVAILABLE");
  }
}

export async function getRoadAdvisory(args) {
  const corridor = args.corridor || (args.origin && args.destination ? `${args.origin} -> ${args.destination}` : "General Uttarakhand");
  try {
    const envelope = await withTimeout(RoadAdvisoryAdapter.getAdvisory({ corridor }), TOOL_TIMEOUT_MS, "getRoadAdvisory");
    return successResult({ corridor, status: envelope.status, data: envelope.data,
      observedAt: envelope.observedAt, provenance: envelope.status||"UNKNOWN" }, envelope.status||"UNKNOWN",
      [{ source: envelope.source||"Uttarakhand Road Safety Department", freshness: envelope.status }]);
  } catch {
    return successResult({ corridor, status: "UNAVAILABLE", data: null,
      message: "Road advisory data currently unavailable.", provenance: "UNAVAILABLE" }, "UNAVAILABLE");
  }
}

export async function getTransitStatus(args) {
  try {
    const envelope = await withTimeout(
      TransitLiveAdapter.getTransitStatus({ origin: args.origin, destination: args.destination, mode: args.mode||"Bus" }),
      TOOL_TIMEOUT_MS, "getTransitStatus");
    return successResult({ origin: args.origin, destination: args.destination, mode: args.mode||"Bus",
      status: envelope.status, data: envelope.data, bookingPortal: envelope.data?.bookingPortal||null,
      provenance: envelope.status==="LIVE"?"LIVE":"UNKNOWN" }, envelope.status||"UNKNOWN",
      [{ source: envelope.source||"Official Booking Portal", freshness: envelope.status||"UNKNOWN" }]);
  } catch {
    return successResult({ origin: args.origin, destination: args.destination, status: "UNKNOWN", data: null,
      message: "Transit schedule not available. Visit UPSRTC or IRCTC official portals.", provenance: "UNKNOWN" }, "UNKNOWN");
  }
}

export async function findStays(args, session) {
  const limit = args.limit || 5;
  const destName = (args.destination || "").trim();

  let targetDistrict = null;
  let canonicalSlug = null;
  const resolved = resolveDestination(destName);
  if (resolved) {
    targetDistrict = resolved.district;
    canonicalSlug = resolved.slug;
  }
  const destDoc = await Destination.findOne({
    $or: [
      { slug: destName.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
      { name: new RegExp(`^${destName}$`, "i") }
    ]
  }).lean();
  if (destDoc) {
    if (!targetDistrict && destDoc.district) targetDistrict = destDoc.district;
    canonicalSlug = destDoc.slug;
  }

  const stayQueryConditions = [];
  if (destName) {
    stayQueryConditions.push({ name: new RegExp(destName, "i") });
    stayQueryConditions.push({ city: new RegExp(destName, "i") });
  }
  if (targetDistrict) {
    stayQueryConditions.push({ district: new RegExp(targetDistrict, "i") });
  }

  const staticStays = await withTimeout(
    Stay.find(stayQueryConditions.length > 0 ? { $or: stayQueryConditions } : {}).limit(limit).lean(),
    TOOL_TIMEOUT_MS,
    "findStays"
  );

  const results = staticStays.map(s => {
    const isGovt = s.isKMVN || s.isGMVN || (s.category && s.category.includes("Government"));
    return {
      id: String(s._id),
      name: s.name,
      district: s.district,
      propertyType: s.propertyType || s.category || "Hotel",
      pricePerNight: s.pricePerNight || s.price?.amount || null,
      isKMVN: s.isKMVN || false,
      isGMVN: s.isGMVN || false,
      provenance: isGovt ? "VERIFIED" : (s.pricePerNight ? "ESTIMATED" : "UNKNOWN"),
      provenanceLabel: isGovt ? "Verified government rest house" : (s.pricePerNight ? "Estimated catalog rate" : "Price not verified")
    };
  });

  try {
    const partnerConditions = [];
    if (canonicalSlug) partnerConditions.push({ destinationSlug: canonicalSlug });
    if (destName) {
      partnerConditions.push({ city: new RegExp(`^${destName}$`, "i") });
      partnerConditions.push({ locality: new RegExp(destName, "i") });
    }
    if (targetDistrict) {
      partnerConditions.push({ district: new RegExp(`^${targetDistrict}$`, "i") });
    }

    const partnerQuery = {
      listingType: "Stay",
      status: "ACTIVE",
      isActive: true,
      ...(partnerConditions.length > 0 ? { $or: partnerConditions } : {})
    };

    const partnerStays = await PartnerListing.find(partnerQuery)
      .limit(limit)
      .populate("partner", "businessName partnerType district city")
      .lean();

    for (const ps of partnerStays) {
      const isVerified = ps.pricing?.provenance === "VERIFIED";
      results.push({
        id: String(ps._id),
        name: ps.title,
        district: ps.district,
        city: ps.city || null,
        locality: ps.locality || null,
        propertyType: ps.category || "Partner Stay",
        pricePerNight: ps.pricing?.amount || null,
        provenance: isVerified ? "VERIFIED" : "PARTNER_CLAIMED",
        provenanceLabel: isVerified ? "Verified price" : "Partner-listed price (unverified)",
        source: "Partner Marketplace"
      });
    }
  } catch (pErr) {
    console.warn("[AgentTools] Partner stays query warning:", pErr.message);
  }

  const uniqueStays = Array.from(new Map(results.map(r => [r.id, r])).values()).slice(0, limit);
  if (session) mergeAllowlist(session, { stays: uniqueStays.map(s => s.id) });

  return successResult(
    { stays: uniqueStays, count: uniqueStays.length, destination: args.destination },
    "verified_dataset",
    [{ source: "Discovery Uttarakhand Stays & Partner Marketplace", freshness: "ACTIVE" }]
  );
}

export async function findRentals(args, session) {
  const limit = args.limit || 5;
  const destName = (args.destination || "").trim();

  let targetDistrict = null;
  const resolved = resolveDestination(destName);
  if (resolved && resolved.district) targetDistrict = resolved.district;

  const rentalQuery = {
    $or: [
      { district: new RegExp(destName, "i") },
      { city: new RegExp(destName, "i") }
    ]
  };
  if (targetDistrict) rentalQuery.$or.push({ district: new RegExp(targetDistrict, "i") });
  if (args.vehicleType) rentalQuery.vehicleType = new RegExp(args.vehicleType, "i");

  const rentals = await withTimeout(Rental.find(rentalQuery).limit(limit).lean(), TOOL_TIMEOUT_MS, "findRentals");
  const results = rentals.map(r => ({
    id: String(r._id),
    name: r.name || r.vehicleName,
    vehicleType: r.vehicleType || r.category || "Vehicle",
    pricePerDay: r.pricePerDay || null,
    capacity: r.capacity || null,
    provenance: r.pricePerDay ? "ESTIMATED" : "UNKNOWN",
    provenanceLabel: r.pricePerDay ? "Estimated rate" : "Price not verified"
  }));

  try {
    const pRentalQuery = {
      listingType: "Rental",
      status: "ACTIVE",
      isActive: true,
      $or: [
        { city: new RegExp(destName, "i") },
        { locality: new RegExp(destName, "i") },
        { "specifications.pickupLocation": new RegExp(destName, "i") }
      ]
    };
    if (targetDistrict) pRentalQuery.$or.push({ district: new RegExp(`^${targetDistrict}$`, "i") });

    const partnerRentals = await PartnerListing.find(pRentalQuery)
      .limit(limit)
      .populate("partner", "businessName partnerType district city")
      .lean();

    for (const pr of partnerRentals) {
      const isVerified = pr.pricing?.provenance === "VERIFIED";
      results.push({
        id: String(pr._id),
        name: pr.title,
        vehicleType: pr.specifications?.model ? `${pr.specifications.brand || ''} ${pr.specifications.model}`.trim() : (pr.category || "Rental"),
        pricePerDay: pr.pricing?.amount || null,
        pickupLocation: pr.specifications?.pickupLocation || pr.city || pr.district,
        provenance: isVerified ? "VERIFIED" : "PARTNER_CLAIMED",
        provenanceLabel: isVerified ? "Verified price" : "Partner-listed price (unverified)",
        source: "Partner Marketplace"
      });
    }
  } catch (prErr) {
    console.warn("[AgentTools] Partner rentals query warning:", prErr.message);
  }

  const uniqueRentals = Array.from(new Map(results.map(r => [r.id, r])).values()).slice(0, limit);
  if (session) mergeAllowlist(session, { rentals: uniqueRentals.map(r => r.id) });

  return successResult(
    { rentals: uniqueRentals, count: uniqueRentals.length },
    "verified_dataset",
    [{ source: "Discovery Uttarakhand Rentals & Partner Marketplace", freshness: "ACTIVE" }]
  );
}

export async function findGuides(args, session) {
  const limit = args.limit || 5;
  const destName = (args.destination || "").trim();

  let targetDistrict = null;
  const resolved = resolveDestination(destName);
  if (resolved && resolved.district) targetDistrict = resolved.district;

  const guideQuery = {
    $or: [
      { districts: new RegExp(destName, "i") },
      { location: new RegExp(destName, "i") }
    ]
  };
  if (targetDistrict) guideQuery.$or.push({ districts: new RegExp(targetDistrict, "i") });
  if (args.specialty) guideQuery.specialties = new RegExp(args.specialty, "i");

  const guides = await withTimeout(Guide.find(guideQuery).limit(limit).lean(), TOOL_TIMEOUT_MS, "findGuides");
  const results = guides.map(g => ({
    id: String(g._id),
    name: g.name,
    languages: g.languages || ["Hindi"],
    specialties: (g.specialties || []).slice(0, 3),
    experience: g.experience || null,
    verifiedByGovt: g.verifiedByGovt || false,
    provenance: g.verifiedByGovt ? "VERIFIED" : "ESTIMATED",
    provenanceLabel: g.verifiedByGovt ? "State Tourism Certified" : "Local mountain guide"
  }));

  try {
    const pGuideQuery = {
      listingType: "Guide",
      status: "ACTIVE",
      isActive: true,
      $or: [
        { city: new RegExp(destName, "i") },
        { locality: new RegExp(destName, "i") }
      ]
    };
    if (targetDistrict) pGuideQuery.$or.push({ district: new RegExp(`^${targetDistrict}$`, "i") });

    const partnerGuides = await PartnerListing.find(pGuideQuery)
      .limit(limit)
      .populate("partner", "businessName partnerType district city")
      .lean();

    for (const pg of partnerGuides) {
      const isVerified = pg.pricing?.provenance === "VERIFIED";
      results.push({
        id: String(pg._id),
        name: pg.title,
        languages: pg.amenities || ["Hindi", "English"],
        specialties: [pg.category || "General Tour"],
        pricePerDay: pg.pricing?.amount || null,
        provenance: isVerified ? "VERIFIED" : "PARTNER_CLAIMED",
        provenanceLabel: isVerified ? "Verified guide fee" : "Partner-listed fee (unverified)",
        source: "Partner Marketplace"
      });
    }
  } catch (pgErr) {
    console.warn("[AgentTools] Partner guides query warning:", pgErr.message);
  }

  const uniqueGuides = Array.from(new Map(results.map(r => [r.id, r])).values()).slice(0, limit);
  if (session) mergeAllowlist(session, { guides: uniqueGuides.map(g => g.id) });

  return successResult(
    { guides: uniqueGuides, count: uniqueGuides.length },
    "verified_dataset",
    [{ source: "Uttarakhand Tourism Guide Platform & Partner Marketplace", freshness: "ACTIVE" }]
  );
}

export async function checkBookingEligibility(args, session) {
  if (!/^[0-9a-fA-F]{24}$/.test(args.listingId)) return failureResult("Invalid listing ID format", "INVALID_ID");
  const listing = await withTimeout(PartnerListing.findById(args.listingId).lean(), TOOL_TIMEOUT_MS, "checkBookingEligibility");
  if (!listing) return failureResult("Listing not found", "NOT_FOUND");
  const isActive = listing.status === "ACTIVE";
  const priceVerified = listing.pricing?.provenance === "VERIFIED" || listing.pricingVerificationStatus === "VERIFIED";
  const eligible = isActive && priceVerified;
  return successResult({
    listingId: String(listing._id), listingName: listing.name||listing.title, eligible,
    status: listing.status, priceVerificationStatus: listing.pricing?.provenance || "UNKNOWN",
    pricePerNight: priceVerified ? listing.pricing?.amount : null, currency: listing.pricing?.currency || "INR",
    eligibilityReason: !isActive ? "Listing is not currently active"
      : !priceVerified ? "Pricing not verified - booking unavailable until confirmed by admin"
      : "Listing active with verified pricing",
    provenance: priceVerified ? "VERIFIED" : (listing.pricing?.provenance || "UNKNOWN"),
    bookingAction: eligible ? "PROCEED_TO_BOOKING_FLOW" : "NOT_ELIGIBLE"
  }, priceVerified ? "VERIFIED" : (listing.pricing?.provenance || "UNKNOWN"));
}

export async function getNearbyRecommendations(args, session, user) {
  const locInput = args.location || session?.contextEntities?.userLocation || user?.location;
  if (!locInput) {
    return failureResult("User location is not set. Please provide a city or district (e.g. 'Nainital', 'Haldwani', 'Dehradun').", "NO_LOCATION");
  }

  const resolved = await resolveLocation(locInput);
  if (!resolved) {
    return failureResult(`Could not resolve location '${args.location || "user location"}' in Uttarakhand.`, "UNRESOLVED_LOCATION");
  }

  const radiusKm = args.radiusKm || 75;
  const nearby = await findNearbyEntities({
    coordinates: resolved.coordinates,
    district: resolved.district,
    city: resolved.city,
    radiusKm,
    interests: user?.interests || [],
    limit: 6
  });

  return successResult({
    location: resolved.city || resolved.district,
    district: resolved.district,
    hasCoordinates: resolved.hasCoordinates,
    nearbyDestinations: (nearby.nearbyDestinations || []).map(d => ({
      name: d.name, district: d.district, distance: d.distanceText, category: d.category
    })),
    nearbyStays: (nearby.nearbyStays || []).map(s => ({
      name: s.name, city: s.city, district: s.district, distance: s.distanceText, price: s.price?.amount || s.pricePerNight
    })),
    nearbyRentals: (nearby.nearbyRentals || []).map(r => ({
      name: r.name, city: r.city, distance: r.distanceText, vehiclesCount: (r.vehicles || []).length
    })),
    nearbyActivities: (nearby.nearbyActivities || []).map(a => ({
      name: a.name, district: a.district, distance: a.distanceText, category: a.category
    })),
    nearbyGuides: (nearby.nearbyGuides || []).map(g => ({
      name: g.name, location: g.location, distance: g.distanceText, specialties: g.specialties
    }))
  }, "verified_dataset", [{ source: "Discovery Uttarakhand Proximity Engine", freshness: "VERIFIED" }]);
}
