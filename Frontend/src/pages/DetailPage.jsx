import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Phone } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SaveVisit from '../components/planner/SaveVisit';
import api from '../api/api';
import { getHimalayanFallbackImage } from '../utils/imageHelpers';
import { hasQuestionableStayPhoto } from '../utils/stayPhotoReview';
import { phoneNumbers } from '../utils/phoneNumbers';
import './listing-detail.css';

const categories = { rentals: 'Rentals', stays: 'Stays', spiritual: 'Spiritual', culture: 'Culture', activities: 'Experiences' };
const text = value => typeof value === 'string' ? value.trim() : '';
const url = value => { try { const parsed = new URL(value); return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : ''; } catch { return ''; } };
const image = value => typeof value === 'string' ? value : value?.url;
const strings = value => Array.isArray(value) ? value.filter(v => typeof v === 'string' && v.trim()) : [];

export default function DetailPage() {
  const { category, slug } = useParams();
  const [item, setItem] = useState(null);
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setItem(null); setState('loading');
    if (!categories[category]) { setState('notfound'); return () => controller.abort(); }
    api.get(`/${category}/${encodeURIComponent(slug)}`, { signal: controller.signal, timeout: 15000 }).then(response => {
      if (!active) return;
      if (response.data?.success && response.data?.data) { setItem(response.data.data); setState('ready'); }
      else setState('notfound');
    }).catch(error => {
      if (!active) return;
      setState(error.response?.status === 404 ? 'notfound' : 'error');
    });
    return () => { active = false; controller.abort(); };
  }, [category, slug, attempt]);
  const fallback = getHimalayanFallbackImage(item);
  const questionableStayPhoto = category === 'stays' && hasQuestionableStayPhoto(item);
  const hero = url(image(item?.coverImage)) || url(image(item?.image)) || url(image(item?.images?.[0])) || url(image(item?.gallery?.[0])) || fallback;
  const location = [text(item?.city), text(item?.district), text(item?.region)].filter((value, index, all) => value && all.indexOf(value) === index).join(', ');
  const highlights = [...new Set([...strings(item?.highlights), ...strings(item?.experiences), ...strings(item?.amenities), ...strings(item?.facilities)])];
  const contacts = phoneNumbers(item?.phone);
  const website = url(item?.website);
  const source = url(item?.sourcePageUrl || item?.sourceUrl);
  const photoSource = text(item?.coverImage?.attribution || item?.coverImage?.source);
  const price = typeof item?.price === 'number' ? item.price : item?.price?.amount ?? item?.pricePerNight ?? item?.pricePerDay;
  const showPrice = Number.isFinite(Number(price)) && Number(price) > 0;
  return <div className="listing-detail-page"><Navbar /><main className="listing-detail-main">
    <Link className="listing-back" to={categories[category] ? `/${category}` : '/explore'}><ArrowLeft size={16} /> Back to {categories[category] || 'explore'}</Link>
    {state === 'loading' && <div className="listing-message" role="status">Loading details…</div>}
    {state === 'notfound' && <div className="listing-message"><h1>Listing not found</h1><p>This listing may have moved or is no longer available.</p><Link to="/explore">Explore destinations</Link></div>}
    {state === 'error' && <div className="listing-message" role="alert"><h1>Couldn’t load this listing</h1><p>Please check your connection and try again.</p><button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button></div>}
    {state === 'ready' && item && <>
      <div className="listing-hero">{questionableStayPhoto ? <div className="listing-photo-unavailable">Property photo unavailable</div> : <><img src={hero} alt={text(item.name || item.title) || 'Listing image'} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallback; }} />{photoSource && <span>Photo: {photoSource}</span>}</>}</div>
      <div className="listing-layout"><article><p className="listing-kicker">{text(item.category) || categories[category]} · UTTARAKHAND</p><h1>{text(item.name || item.title) || 'Listing'}</h1>{location && <p className="listing-location"><MapPin size={16} /> {location}</p>}
        {(text(item.description) || text(item.shortDescription)) && <section><h2>About this place</h2><p className="listing-description">{text(item.description) || text(item.shortDescription)}</p></section>}
        {highlights.length > 0 && <section><h2>Highlights &amp; amenities</h2><ul className="listing-highlights">{highlights.map((value, index) => <li key={`${value}-${index}`}>{value}</li>)}</ul></section>}
        {(text(item.bestTimeToVisit) || text(item.idealDuration)) && <section><h2>Plan your visit</h2>{text(item.bestTimeToVisit) && <p>Suggested season: {item.bestTimeToVisit}</p>}{text(item.idealDuration) && <p>Suggested duration: {item.idealDuration}</p>}<p>Conditions and access can change. Confirm with local authorities before travelling.</p></section>}
        {Array.isArray(item.vehicles) && item.vehicles.length > 0 && <section><h2>Listed vehicles</h2><ul className="listing-vehicles">{item.vehicles.map((vehicle, i) => <li key={vehicle._id || i}><span>{text(vehicle.name) || 'Vehicle'}{text(vehicle.type) && <small>{vehicle.type}</small>}</span><span>{Number(vehicle.pricePerDay) > 0 ? `₹${Number(vehicle.pricePerDay).toLocaleString('en-IN')}/day` : 'Price on request'}</span></li>)}</ul><p>Vehicle details and rates are supplied by the listing and may change.</p></section>}
        <SaveVisit name={text(item.name || item.title) || 'Listing'} path={`/${category}/${slug}`} />
        {source && <section><h2>Source</h2><a className="listing-source" href={source} target="_blank" rel="noreferrer">{text(item.sourceName) || 'View source'} <ExternalLink size={14} /></a></section>}
      </article><aside><p className="listing-kicker">BEFORE YOU GO</p><h2>{showPrice ? `Listed price: ₹${Number(price).toLocaleString('en-IN')}` : 'Check with the provider'}</h2><p>Prices, availability, services and access may have changed. Please confirm details directly before making plans.</p>{(category === 'stays' || category === 'rentals') && <p className="listing-notice">Online booking is currently unavailable. No reservation has been made.</p>}{contacts.map((contact, index) => <a key={contact} className="listing-contact" href={`tel:${contact}`}><Phone size={16} /> {contacts.length > 1 ? `Call ${index + 1}: ${contact}` : 'Call provider'}</a>)}{website && <a className="listing-website" href={website} target="_blank" rel="noreferrer">Visit provider website <ExternalLink size={14} /></a>}</aside></div>
    </>}
  </main><Footer /></div>;
}
