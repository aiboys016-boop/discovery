import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, MapPin, Plus, Camera } from 'lucide-react';
import { getCardImages, getEntityPlaceholderSvg } from '../../utils/imageHelpers';
import { hasQuestionableStayPhoto } from '../../utils/stayPhotoReview';

export default function InteractiveStayCard({ stay, isFav, onToggleFav, onAddToTrip, onOpenLightbox }) {
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [favoriteError, setFavoriteError] = useState('');
  async function favorite() {
    if (favoriteBusy) return;
    setFavoriteBusy(true); setFavoriteError('');
    try {
      const result = await onToggleFav(stay);
      if (!result?.success && !result?.requiresAuth) setFavoriteError('Could not update favourites. Please try again.');
    } catch { setFavoriteError('Could not update favourites. Please try again.'); }
    finally { setFavoriteBusy(false); }
  }
  const id = stay.slug || stay.id || stay._id;
  const questionable = hasQuestionableStayPhoto(stay);
  const images = questionable ? [getEntityPlaceholderSvg(stay)] : getCardImages(stay);
  const image = images[0];
  const location = typeof stay.location === 'string' ? stay.location : (stay.city || stay.district || 'Uttarakhand');
  const rawPrice = stay.price?.amount ?? stay.pricePerNight ?? (typeof stay.price === 'number' ? stay.price : null);
  const price = Number(rawPrice);
  const hasPrice = rawPrice != null && Number.isFinite(price) && price > 0;
  return <article className="stay-editorial-card">
    <div className="stay-editorial-image"><img src={image} alt={questionable ? 'Property photo unavailable' : (stay.name || 'Stay')} loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = getEntityPlaceholderSvg(stay); }} />{!questionable && <button type="button" className="stay-gallery" aria-label={`View photos of ${stay.name}`} onClick={() => onOpenLightbox?.(images.map((url, index) => ({ url, title: `${stay.name} — photo ${index + 1}` })), 0)}><Camera size={14} /> Photos</button>}{questionable && <span className="stay-gallery">Property photo unavailable</span>}<button type="button" className="stay-favorite" onClick={favorite} disabled={favoriteBusy} aria-label={isFav ? `Remove ${stay.name} from favourites` : `Save ${stay.name} to favourites`} aria-pressed={isFav}><Heart size={18} fill={isFav ? 'currentColor' : 'none'} /></button></div>
    <div className="stay-editorial-body">{favoriteError && <p role="alert" className="mb-2 text-xs text-red-700">{favoriteError}</p>}<p className="marketplace-kicker">{stay.category || stay.type || 'STAY'}</p><h3>{stay.name}</h3><p className="stay-location"><MapPin size={14} /> {location}</p>{(stay.shortDescription || stay.description) && <p className="stay-description">{stay.shortDescription || stay.description}</p>}<div className="stay-editorial-footer"><div>{hasPrice ? <><strong>₹{price.toLocaleString('en-IN')}</strong><small> listed price · confirm with property</small></> : <small>Price on enquiry</small>}</div><div className="stay-card-actions"><button type="button" aria-label={`Add ${stay.name} to trip`} onClick={() => onAddToTrip(stay, hasPrice ? price : null, location, image)}><Plus size={16} /></button><Link to={id ? `/stays/${encodeURIComponent(id)}` : '/stays'} aria-label={`View ${stay.name}`}><ArrowUpRight size={18} /></Link></div></div></div>
  </article>;
}
