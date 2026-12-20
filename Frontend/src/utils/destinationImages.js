// This catalogue image has conflicting subject/author metadata on its source page.
const CONFLICTING_IMAGE = 'https://upload.wikimedia.org/wikipedia/commons/9/9e/ADI_KAILASH.jpg';
const PREFERRED_ADI_PHOTO = 'https://commons.wikimedia.org/wiki/File:Adi_Kailash_and_Parvati_kund,_Uttarakhand.jpg';
const urlOf = image => typeof image === 'string' ? image : image?.url;
const isConflicting = image => urlOf(image) === CONFLICTING_IMAGE;
export function cleanDestinationPhotos(place) {
  if (!place || typeof place !== 'object') return place;
  const gallery = Array.isArray(place.gallery) ? place.gallery.filter(image => !isConflicting(image)) : place.gallery;
  const images = Array.isArray(place.images) ? place.images.filter(image => !isConflicting(image)) : place.images;
  let coverImage = isConflicting(place.coverImage) ? null : place.coverImage;
  // Only replace the known conflicting cover; retain later editorial changes.
  if (!coverImage && place.slug === 'adi-kailash') coverImage = gallery?.find(image => image?.sourcePage === PREFERRED_ADI_PHOTO) || null;
  return {...place, coverImage, gallery, images};
}
