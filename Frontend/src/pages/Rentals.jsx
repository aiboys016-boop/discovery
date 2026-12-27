import { useTravelArea } from '../context/TravelAreaContext';
import { localItems } from '../utils/travelArea';
import { useSlowLoading } from '../hooks/useSlowLoading';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Car, Check, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Pagination from '../components/common/Pagination';
import { useRentals } from '../hooks/useRentals';
import { useMapStore } from '../store/mapStore';
import { diversifyProviders, filterRentals } from '../utils/rentalSearch';
import { rentalCardImage } from '../utils/rentalImages';
import { phoneNumbers } from '../utils/phoneNumbers';
import { findNearestHub } from '../utils/geoHelpers';
import './rentals-editorial.css';

const PAGE_SIZE = 9;
const typeOptions = [['all', 'All vehicles'], ['bike', 'Motorcycles'], ['scooter', 'Scooters'], ['car', 'Cars'], ['suv', 'SUVs & 4x4'], ['van', 'Vans & travellers']];
const safeExternal = value => { try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const location = item => [...new Set([item.city, item.district].filter(Boolean))].join(', ') || 'Uttarakhand';
const photoUrl = item => { const candidate = typeof item.image === 'string' ? item.image : item.image?.url; return safeExternal(candidate); };
const priceText = item => { const amount = Number(item.price?.amount ?? item.pricePerDay); return Number.isFinite(amount) && amount > 0 ? `₹${amount.toLocaleString('en-IN')}` : null; };

function VehicleImage({ item }) {
  const original = photoUrl(item);
  const optimized = rentalCardImage(original);
  const [src, setSrc] = useState(optimized);
  const [imageState, setImageState] = useState('loading');
  useEffect(() => { setSrc(optimized); setImageState('loading'); }, [optimized]);
  const onError = () => {
    // Some Wikimedia thumbnails may not exist: retry the original once.
    if (src && original && src !== original) { setSrc(original); return; }
    setImageState('failed');
  };
  const representative = /representative|not the actual/i.test(item.photoInfo?.alt || '');
  return <div className="rentals-card-image">{src && imageState !== 'failed' && <img className={imageState === 'loaded' ? 'is-loaded' : ''} src={src} alt={item.photoInfo?.alt || `${item.name} listing photo`} loading="lazy" decoding="async" onLoad={() => setImageState('loaded')} onError={onError} />}{(!src || imageState !== 'loaded') && <div className="rentals-image-empty"><Car size={34} strokeWidth={1.3} /><span>{src && imageState === 'loading' ? 'Loading photo…' : 'Photo unavailable'}</span></div>}{src && imageState === 'loaded' && <span className="rentals-image-note">{representative ? 'Model photo, not actual vehicle' : 'Confirm photo with provider'}</span>}</div>;
}

function RentalDetail({ item, onClose, pickupDate, returnDate }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const openAddToTripModal = useMapStore(state => state.openAddToTripModal);
  useEffect(() => {
    if (!item) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = event => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const elements = [...(dialogRef.current?.querySelectorAll('a[href], button:not([disabled]), summary') || [])];
        if (!elements.length) return;
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [item, onClose]);
  if (!item) return null;
  const numbers = phoneNumbers(item.phone);
  const website = safeExternal(item.website);
  const listingId = item.isPartnerListing ? item._id : (item.slug || item._id);
  const listingPath = listingId ? `/rentals/${encodeURIComponent(listingId)}` : '/rentals';
  return <div className="rentals-dialog-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section ref={dialogRef} className="rentals-dialog" role="dialog" aria-modal="true" aria-labelledby="rental-dialog-title">
    <button type="button" ref={closeRef} className="rentals-dialog-close" onClick={onClose} aria-label="Close vehicle details"><X size={20} /></button>
    <VehicleImage item={item} />{item.photoInfo?.attribution && <p className="rental-photo-credit">Photo: {item.photoInfo.attribution}{safeExternal(item.photoInfo.sourcePage) && <> · <a href={safeExternal(item.photoInfo.sourcePage)} target="_blank" rel="noopener noreferrer">Source &amp; licence</a></>}</p>}<div className="rentals-dialog-body"><p className="rentals-overline">{item.type || 'VEHICLE RENTAL'} · {location(item)}</p><h2 id="rental-dialog-title">{item.name}</h2>{item.businessName && <p className="rentals-dialog-provider">Listed by {item.businessName}</p>}
    <div className="rentals-dialog-price"><strong>{priceText(item) || 'Price on request'}</strong>{priceText(item) && <span> / {item.price?.unit || 'day'}</span>}<small>{priceText(item) ? 'Listed price; confirm before travel.' : 'Ask the provider for the current price.'}</small></div>
    {(pickupDate || returnDate) && <div className="rental-trip-summary"><strong>Your dates</strong><span>{pickupDate || 'Pickup not selected'} → {returnDate || 'Return not selected'}</span><small>Share these dates with the provider when you call.</small></div>}
    <p className="rental-confirmation-note">Online booking unavailable. Confirm price and availability with the provider.</p>
    <div className="rentals-dialog-actions">{numbers.map((number, index) => <a key={number} className="rentals-button-primary" href={`tel:${number}`}>{numbers.length > 1 ? `Call ${index + 1}: ${number}` : 'Call provider'} <ArrowUpRight size={16} /></a>)}{website && <a className="rentals-button-secondary" href={website} target="_blank" rel="noreferrer">Provider website <ArrowUpRight size={15} /></a>}<Link className="rentals-button-secondary" to={listingPath}>Full listing <ArrowRight size={15} /></Link><button type="button" className="rentals-text-button" onClick={() => { onClose(); openAddToTripModal({ id: item._id, slug: item.isPartnerListing ? null : item.slug, name: item.name, type: 'rental' }); }}>Save to trip</button></div>
    <details className="rental-more-info"><summary>Provider details &amp; rental checklist</summary>{item.description && <div className="rentals-dialog-description"><h3>About the provider</h3><p>{item.description}</p></div>}<div className="rentals-info-note"><strong>Confirm before pickup</strong><ul className="rental-checklist"><li>Dates, pickup point and total price</li><li>Deposit, refund and cancellation terms</li><li>Licence, helmet and required documents</li><li>Fuel, kilometre limit, insurance and vehicle condition</li></ul></div></details>
    {!numbers.length && !website && <p className="rentals-contact-note">Contact details are not available for this listing.</p>}</div></section></div>;
}

function RentalCard({ item, onDetails }) {
  const price = priceText(item);
  return <article className="rentals-card"><VehicleImage item={item} /><div className="rentals-card-body"><p className="rentals-card-location"><MapPin size={13} /> {location(item)}</p><h3>{item.name || 'Vehicle listing'}</h3><p className="rentals-card-provider">{item.businessName || 'Rental provider'}</p><div className="rentals-card-meta"><span>{item.type || 'Vehicle'}</span></div><div className="rentals-card-footer"><div><strong>{price || 'Price on request'}</strong>{price && <span> / {item.price?.unit || 'day'}</span>}<small>{price ? 'Confirm rate with provider' : 'Ask provider'}</small></div><button type="button" onClick={() => onDetails(item)} aria-label={`View details for ${item.name}`}>See details <ArrowUpRight size={15} /></button></div></div></article>;
}

export default function Rentals() {
  const [params] = useSearchParams();
  const { area } = useTravelArea();
  const { rentals, loading, error, refetch } = useRentals();
  const slowLoading = useSlowLoading(loading);
  const [query, setQuery] = useState(() => params.get('city') || params.get('location') || params.get('q') || '');
  const urlQuery = params.get('city') || params.get('location') || params.get('q') || '';
  useEffect(() => { setQuery(urlQuery); }, [urlQuery]);
  const [category, setCategory] = useState(() => { const value = params.get('type') || params.get('vehicle') || params.get('category'); return typeOptions.some(([key]) => key === value) ? value : 'all'; });
  const [mode, setMode] = useState('self-drive');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('recommended');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  useEffect(() => { setPage(1); }, [query, category, maxPrice, sort, area]);
  const cities = useMemo(() => [...new Set(rentals.map(item => item.city).filter(city => typeof city === 'string' && city.trim()))].sort(), [rentals]);
  const results = useMemo(() => { const matches = filterRentals(query.trim() ? rentals : localItems(rentals, area), { query, category, maxPrice, sort }); return sort === 'recommended' ? diversifyProviders(matches) : matches; }, [rentals, query, category, maxPrice, sort, area]);
  const pages = Math.ceil(results.length / PAGE_SIZE);
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const active = Boolean(query || category !== 'all' || maxPrice || sort !== 'recommended');
  const clear = () => { setQuery(''); setCategory('all'); setMaxPrice(''); setSort('recommended'); setLocationMessage(''); };
  const findNearby = () => {
    if (!navigator.geolocation) { setLocationMessage('Location is unavailable in this browser. Please enter a town.'); return; }
    setLocating(true); setLocationMessage('');
    navigator.geolocation.getCurrentPosition(position => {
      const nearest = findNearestHub(position.coords.latitude, position.coords.longitude, cities);
      setLocating(false);
      if (!nearest) { setLocationMessage('No nearby listed hub could be identified. Please enter a town.'); return; }
      setQuery(nearest.city);
      setLocationMessage(`Nearest listed hub: ${nearest.city}, approximately ${Math.round(nearest.distanceKm)} km away. Actual provider distances may differ.`);
    }, () => { setLocating(false); setLocationMessage('Location unavailable or permission denied. Please enter a town.'); }, { timeout: 10000, maximumAge: 60000 });
  };
  return <div className="rentals-page"><Navbar /><main>
    <section className="rentals-hero"><div className="rentals-hero-inner"><div className="rentals-hero-copy"><p className="rentals-overline"><span /> EXPLORE AT YOUR OWN PACE</p><h1>Your road,<br /><em>your kind of ride.</em></h1><p>Explore local vehicle rentals for journeys across Uttarakhand.</p><a href="#rental-results">Explore rentals <ArrowDown size={16} /></a></div><div className="rentals-hero-image"><img src={`${import.meta.env.BASE_URL}assets/rentals-road-editorial.jpg`} alt="" fetchPriority="high" /></div></div></section>
    <div className="rentals-search-wrap"><div className="rental-mode-switch" role="group" aria-label="Choose ride type"><button type="button" aria-pressed={mode === 'self-drive'} className={mode === 'self-drive' ? 'is-selected' : ''} onClick={() => setMode('self-drive')}><strong>Self-drive</strong><span>Bikes, scooters &amp; cars</span></button><button type="button" aria-pressed={mode === 'taxi'} className={mode === 'taxi' ? 'is-selected' : ''} onClick={() => setMode('taxi')}><strong>Taxi &amp; shared rides</strong><span>Travel with a driver</span></button></div>{mode === 'self-drive' && <><form className="rentals-search" onSubmit={e => { e.preventDefault(); document.getElementById('rental-results')?.scrollIntoView({ behavior: 'smooth' }); }}><div className="rentals-search-heading"><span className="rentals-search-icon"><MapPin size={20} /></span><div><strong>Plan your self-drive</strong><small>Choose a location and dates</small></div></div><div className="rentals-search-field"><label className="sr-only" htmlFor="rental-location-input">Search rentals by location or vehicle</label><Search size={18} aria-hidden="true" /><input id="rental-location-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Town or vehicle" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}</div><div className="rental-date-fields"><label>Pickup date <input type="date" value={pickupDate} onChange={e => { const value = e.target.value; setPickupDate(value); if (returnDate && value && returnDate < value) setReturnDate(''); }} /></label><label>Return date <input type="date" min={pickupDate || undefined} value={returnDate} onChange={e => setReturnDate(e.target.value)} /></label></div><button className="rentals-search-button" type="submit">Find vehicles <ArrowRight size={16} /></button></form><p className="rental-dates-note">Dates help plan your enquiry; listings are not filtered by live availability.</p><div className="rentals-hubs"><span>POPULAR LOCATIONS</span><button type="button" className={!query ? 'is-selected' : ''} onClick={() => setQuery('')}>All locations</button>{cities.slice(0, 7).map(city => <button key={city} type="button" className={query.toLowerCase() === city.toLowerCase() ? 'is-selected' : ''} onClick={() => setQuery(city)}>{city}</button>)}</div><div className="rentals-nearby"><button type="button" onClick={findNearby} disabled={locating || loading}>{locating ? 'Finding nearby listings…' : 'Use my location'}</button>{locationMessage && <span role="status">{locationMessage}</span>}</div></>}</div>
    <section id="rental-results" className="rentals-results">{mode === 'taxi' ? <div className="rental-taxi-empty"><p className="rentals-overline">TAXI &amp; SHARED RIDES</p><h2>Looking for a ride <em>with a driver?</em></h2><p>Verified taxi and shared-ride listings aren't available here yet. We won't show unverified routes or fares.</p><button type="button" onClick={() => setMode('self-drive')}>Explore rental listings <ArrowRight size={16} /></button></div> : <><div className="rentals-section-heading"><div><p className="rentals-overline">THE JOURNEY IS YOURS</p><h2>Find a vehicle <em>for the road.</em></h2><p>{query.trim() ? `Showing listings that mention “${query.trim()}”. Confirm the pickup location with the provider.` : 'Browse local rental listings. Confirm self-drive options and pickup with the provider.'}</p></div><div className="rentals-count" role="status">{loading ? 'Loading vehicles…' : error ? 'Listings unavailable' : `${results.length} ${results.length === 1 ? 'vehicle' : 'vehicles'} listed`}</div></div>
      <div className="rentals-notice"><span><SlidersHorizontal size={17} /></span><p><strong>Contact to confirm.</strong> Self-drive, price and availability are not verified. Online booking is unavailable.</p></div>
      <div className="rental-quick-types" role="group" aria-label="Quick vehicle type filters">
        {typeOptions.map(([value, label]) => <button key={value} type="button" aria-pressed={category === value} className={category === value ? 'is-selected' : ''} onClick={() => setCategory(value)}>{label}</button>)}
      </div>
      <details className="rental-filter-details"><summary><SlidersHorizontal size={16} /> Filters &amp; sorting</summary><div className="rentals-toolbar"><label>Vehicle type<select value={category} onChange={e => setCategory(e.target.value)}>{typeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Max price / day<select value={maxPrice} onChange={e => setMaxPrice(e.target.value)}><option value="">Any price</option><option value="1000">Up to ₹1,000</option><option value="2000">Up to ₹2,000</option><option value="3500">Up to ₹3,500</option><option value="5000">Up to ₹5,000</option></select></label><label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">Listing order</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option></select></label>{active && <button type="button" onClick={clear} className="rentals-clear">Clear filters <X size={14} /></button>}</div></details>
      {loading ? <div className="rentals-state" role="status"><span className="rentals-spinner" />{slowLoading ? 'The listings service is taking longer than usual. Please wait…' : 'Loading vehicle listings…'}</div> : error ? <div className="rentals-state" role="alert"><h3>We couldn’t load rentals</h3><p>{error}</p><button type="button" onClick={refetch}>Try again</button></div> : results.length === 0 ? <div className="rentals-state"><h3>No vehicles found</h3><p>Try another location or clear the search to see more listings.</p><button type="button" onClick={clear}>Clear filters</button></div> : <><div className="rentals-grid" id="rentals-grid">{visible.map(item => <RentalCard key={item.compositeId || item._id} item={item} onDetails={setSelected} />)}</div>{pages > 1 && <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} scrollTargetId="rental-results" />}</>}
      <div className="rentals-bottom-note"><div><p className="rentals-overline">TRAVEL THOUGHTFULLY</p><h2>A good journey starts with<br /><em>a little preparation.</em></h2></div><p><Check size={16} /> Check driving licence requirements, vehicle condition and local road conditions with the relevant provider and authorities.</p><Link to="/explore">Explore Uttarakhand <ArrowUpRight size={16} /></Link></div></>}
    </section></main><RentalDetail item={selected} onClose={() => setSelected(null)} pickupDate={pickupDate} returnDate={returnDate} /><Footer /></div>;
}
