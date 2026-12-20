import { useTravelArea } from '../context/TravelAreaContext';
import { localItems } from '../utils/travelArea';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Camera, Compass, MapPin, Plus, RefreshCw, Search, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useActivities } from '../hooks/useActivities';
import { useSlowLoading } from '../hooks/useSlowLoading';
import { useMapStore } from '../store/mapStore';
import { experienceImage, experienceOptions, experienceText, filterExperiences, safeExternalUrl } from '../utils/experienceSearch';
import './experiences-editorial.css';

const PAGE_SIZE = 9;

function ExperienceCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const openAddToTripModal = useMapStore(state => state.openAddToTripModal);
  const photo = experienceImage(item);
  const id = item.isPartnerListing ? (item._id || item.id) : (item.slug || item._id || item.id);
  const name = experienceText(item.name || item.title) || 'Unnamed experience';
  const place = [...new Set([item.city, item.district, item.region].map(experienceText).filter(Boolean))].join(' · ');
  const description = experienceText(item.shortDescription || item.description);
  const rawPrice = typeof item.price === 'number' ? item.price : item.price?.amount;
  const price = Number(rawPrice);
  const currency = experienceText(item.price?.currency);
  const displayPrice = Number.isFinite(price) && price > 0 && (!currency || currency.toUpperCase() === 'INR') ? `₹${price.toLocaleString('en-IN')}` : 'Check with provider';
  const source = safeExternalUrl(photo?.source);
  const path = id ? `/activities/${encodeURIComponent(id)}` : '/activities';
  return <article className="exp-card">
    <Link className="exp-card-photo" to={path} aria-label={`View ${name}`}>
      {photo && !imageFailed ? <img src={photo.url} alt="" loading="lazy" decoding="async" onError={() => setImageFailed(true)} /> : <div className="exp-image-placeholder"><Camera size={24} strokeWidth={1.4}/><span>Photo unavailable</span></div>}
      <span className="exp-badge">{experienceText(item.category) || 'EXPERIENCE'}</span>
      {item.isPartnerListing && <span className="exp-partner">Partner listing</span>}
    </Link>
    <div className="exp-card-body"><p className="exp-card-location"><MapPin size={13} />{place || 'Uttarakhand · location not specified'}</p>
      <h3><Link to={path}>{name}</Link></h3>
      <p className="exp-card-description">{description || 'Details are not available yet. Please confirm information before travelling.'}</p>
      {experienceText(item.idealDuration) && <p className="exp-duration">Suggested duration: {item.idealDuration}</p>}
      <div className="exp-card-bottom"><div><span>LISTED PRICE</span><strong>{displayPrice}</strong></div><div className="exp-card-actions"><button type="button" aria-label={`Save ${name} to trip`} onClick={() => openAddToTripModal({slug: item.isPartnerListing ? null : item.slug, id, _id: id, name, itemType: 'activity', type: 'activity', location: place})}><Plus size={16}/> Save</button><Link to={path}>Details <ArrowRight size={15}/></Link></div></div>
      {photo && !imageFailed && <p className="exp-photo-credit">Listing photo · not independently verified{photo.attribution && <> · {photo.attribution}</>}{photo.license && <> · {photo.license}</>}{source && <> · <a href={source} target="_blank" rel="noreferrer">Source <ArrowUpRight size={10}/></a></>}</p>}
    </div>
  </article>;
}

export default function Activities() {
  const [params, setParams] = useSearchParams();
  const { area } = useTravelArea();
  const { activities, loading, error, refetch } = useActivities();
  const slow = useSlowLoading(loading);
  const [page, setPage] = useState(1);
  const query = params.get('q') || params.get('location') || params.get('destination') || '';
  const region = params.get('region') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') === 'name' ? 'name' : 'catalog';
  const items = useMemo(() => Array.isArray(activities) ? activities.filter(item => item && typeof item === 'object') : [], [activities]);
  const regions = useMemo(() => [...new Set([...experienceOptions(items, 'region'), ...experienceOptions(items, 'district')])].sort((a,b) => a.localeCompare(b)), [items]);
  const categories = useMemo(() => experienceOptions(items, 'category'), [items]);
  const results = useMemo(() => filterExperiences((query || region) ? items : localItems(items, area), { query, region, category, sort }), [items, query, region, category, sort, area]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const hasFilters = Boolean(query || region || category);
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (key === 'q') { next.delete('location'); next.delete('destination'); }
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true }); setPage(1);
  }
  function clear() { setParams({}, { replace: true }); setPage(1); }
  return <div className="exp-page"><Navbar/><main>
    <section className="exp-intro"><div className="exp-wrap exp-intro-grid"><div><p className="exp-eyebrow"><Compass size={15}/> EXPLORE UTTARAKHAND</p><h1>Experiences worth <em>the journey.</em></h1><p>From lakeside walks to Himalayan trails, explore ideas across Garhwal and Kumaon. Check access, weather and availability before you travel.</p><a href="#experiences" className="exp-intro-link">Explore experiences <ArrowRight size={16}/></a></div><div className="exp-intro-aside"><span>JOURNEYS, AT YOUR PACE</span><strong>Find your<br/><em>way out there.</em></strong><p>Explore ideas. Save a plan. Confirm the details locally.</p><Compass size={54} strokeWidth={.8}/></div></div></section>
    <section className="exp-wrap exp-content" id="experiences"><div className="exp-heading"><div><p className="exp-eyebrow">FIND YOUR EXPERIENCE</p><h2>Where to next?</h2><p>Search by place, activity or keyword. Filters update results as you choose.</p></div></div>
      <div className="exp-filters" aria-label="Filter experiences"><label className="exp-search"><span>Search</span><div><Search size={17}/><input type="search" value={query} onChange={event => update('q', event.target.value)} placeholder="Try Nainital, trek or boating" /></div></label><label><span>Region or district</span><select value={region} onChange={event => update('region', event.target.value)}><option value="">All places</option>{region && !regions.includes(region) && <option value={region}>{region}</option>}{regions.map(value => <option key={value}>{value}</option>)}</select></label><label><span>Activity type</span><select value={category} onChange={event => update('category', event.target.value)}><option value="">All activities</option>{category && !categories.includes(category) && <option value={category}>{category}</option>}{categories.map(value => <option key={value}>{value}</option>)}</select></label><label><span>Sort by</span><select value={sort} onChange={event => update('sort', event.target.value === 'catalog' ? '' : event.target.value)}><option value="catalog">Catalog order</option><option value="name">Name A–Z</option></select></label></div>
      {categories.length > 0 && <div className="exp-quick-discover" role="group" aria-label="Browse experience categories"><span>EXPLORE BY INTEREST</span><div><button type="button" aria-pressed={!category} onClick={() => update('category', '')}>All experiences</button>{categories.slice(0, 8).map(value => <button key={value} type="button" aria-pressed={category === value} onClick={() => update('category', category === value ? '' : value)}>{value}</button>)}</div></div>}
      <div className="exp-results-line"><p role="status">{loading ? (slow ? 'Taking longer than usual to load experiences…' : 'Loading experiences…') : error ? 'Experiences unavailable' : `${results.length} ${results.length === 1 ? 'experience' : 'experiences'}${hasFilters ? ' found' : ' to explore'}`}</p>{hasFilters && <button type="button" onClick={clear}><X size={14}/> Clear filters</button>}</div>
      {loading ? <div className="exp-message"><Compass size={25}/><h3>Finding experiences</h3><p>Please wait while we load the catalog.</p></div> : error ? <div className="exp-message" role="alert"><h3>Couldn’t load experiences</h3><p>Please check your connection and try again.</p><button onClick={refetch}><RefreshCw size={15}/> Try again</button></div> : !results.length ? <div className="exp-message"><h3>No experiences found</h3><p>Try another keyword or choose Show all above to explore the wider catalog.</p>{hasFilters && <button onClick={clear}>Clear filters</button>}</div> : <><div className="exp-grid">{visible.map((item, index) => <ExperienceCard key={item._id || item.id || item.slug || index} item={item}/>)}</div>{pages > 1 && <nav className="exp-pagination" aria-label="Experience pages"><button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pages}</span><button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></nav>}</>}
    </section><section className="exp-wrap exp-planner"><div><p className="exp-eyebrow">MAKE IT YOURS</p><h2>Keep your ideas together.</h2><p>Save experiences to a simple trip outline on this device. It is not a reservation.</p></div><Link to="/trip-planner">Plan your trip <ArrowRight size={16}/></Link></section>
  </main><Footer/></div>;
}
