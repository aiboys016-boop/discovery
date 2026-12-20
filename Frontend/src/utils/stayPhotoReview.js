// Catalog records whose supplied pictures were found to be unrelated stock,
// nearby scenery, or a different Gunji (Mongolia). Do not treat as property photos.
const FLAGGED_STAYS = new Set([
  'langdale-lodge-nainital', 'emily-lodge-nainital', 'prashants-homestay-nainital',
  'pahadi-kothi-pangot', 'royal-apple-cottage-nainital', 'kmvn-trh-bhowali',
  'kmvn-jyolingkong-camp', 'kmvn-gunji-camp', 'kailash-mansarovar-homestay-gunji',
  'kmvn-budhi-camp', 'kmvn-nabhidang-camp', 'kmvn-trh-narayan-ashram',
]);
export function hasQuestionableStayPhoto(stay) {
  const slug = typeof stay?.slug === 'string' ? stay.slug.toLowerCase() : '';
  return FLAGGED_STAYS.has(slug);
}
