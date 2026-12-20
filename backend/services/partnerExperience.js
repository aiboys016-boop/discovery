// Public, explicitly allowlisted representation. Never expose partner or verification records.
export function publicPartnerExperience(listing) {
  return {
    _id: listing._id, slug: listing.slug, name: listing.title,
    category: listing.category || 'Experience', district: listing.district,
    city: listing.city, location: listing.location, description: listing.description,
    images: listing.images || [], coverImage: listing.images?.[0] || null,
    price: listing.pricing ? { amount: listing.pricing.amount, unit: listing.pricing.unit, currency: listing.pricing.currency, provenance: listing.pricing.provenance } : null,
    amenities: listing.amenities || [], isPartnerListing: true
  };
}
