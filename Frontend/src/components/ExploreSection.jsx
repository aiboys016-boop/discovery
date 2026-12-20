import { useTravelArea } from '../context/TravelAreaContext';
import { localItems } from '../utils/travelArea';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js/basic';
import { ArrowRight, ArrowUpRight, MapPin, Search, X } from 'lucide-react';
import FavoriteButton from './FavoriteButton';
import FilterPills from './FilterPills';
import { useDestinations } from '../hooks/useDestinations';
import './explore-editorial.css';

const aliases = {'आदि कैलाश':'adi kailash','आदि कैलाश पर्वत':'adi kailash','केदारनाथ':'kedarnath','बद्रीनाथ':'badrinath','औली':'auli','ऋषिकेश':'rishikesh','नैनीताल':'nainital','मसूरी':'mussoorie','चोपता':'chopta','पिथौरागढ़':'pithoragarh'};
const normalize = text => { let result = text.toLowerCase().trim(); for (const [hi,en] of Object.entries(aliases)) result = result.replace(hi,en); return result; };
function sourceImage(place) { return typeof place.coverImage === 'string' ? place.coverImage : place.coverImage?.url || (typeof place.gallery?.[0] === 'string' ? place.gallery[0] : place.gallery?.[0]?.url); }
function typeMatch(dest, filter) {
  if (filter === 'All') return true;
  const region = String(dest.region || '').toLowerCase();
  if (filter === 'Kumaon' || filter === 'Garhwal') return region === filter.toLowerCase();
  const content = [dest.category, dest.description, dest.shortDescription, ...(dest.experiences || []), ...(dest.highlights || [])].join(' ').toLowerCase();
  return filter === 'Spiritual' ? /temple|pilgrim|sacred|shrine|ghat|ashram|dham|gurdwara/.test(content) : filter === 'Adventure' ? /trek|raft|ski|safari|camp|adventure|climb/.test(content) : /lake|valley|meadow|peak|wildlife|park|waterfall|forest/.test(content);
}
export default function ExploreSection() {
  const { destinations, loading, error, snapshot, refetch } = useDestinations();
  const { area } = useTravelArea();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [limit, setLimit] = useState(12);
  const [focused, setFocused] = useState(false);
  const box = useRef(null);
  useEffect(() => { const outside = e => { if (!box.current?.contains(e.target)) setFocused(false); }; document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside); }, []);
  useEffect(() => setLimit(12), [query,category]);
  const index = useMemo(() => new Fuse(destinations, { keys:[{name:'name',weight:4},{name:'district',weight:2},{name:'region',weight:1},{name:'category',weight:1}], threshold:.28, ignoreLocation:true }), [destinations]);
  const matches = useMemo(() => { const q = normalize(query); const found = !q ? destinations : q.length < 3 ? destinations.filter(d => [d.name,d.district,d.region,d.category].some(v => String(v || '').toLowerCase().includes(q))) : index.search(q).map(r=>r.item); return (q ? found : localItems(found, area)).filter(d=>typeMatch(d,category)); }, [query, category, destinations, index, area]);
  const suggestions = query.trim() ? matches.slice(0,5) : [];
  const clear = () => { setQuery(''); setCategory('All'); setLimit(12); };
  return <section id="explore" className="explore-editorial"><div className="explore-top"><div><p>THE UTTARAKHAND COLLECTION</p><h1>Find your place<br/><em>in the mountains.</em></h1><span>From sacred peaks to quiet valleys, explore destinations across the hills.</span></div><Link to="/map">Open the map <ArrowUpRight size={16}/></Link></div>
    <div className="explore-discovery"><div ref={box} className="explore-search-wrap"><div className="explore-search"><Search size={19}/><label htmlFor="destination-search" className="sr-only">Search destinations, districts or regions</label><input id="destination-search" type="search" autoComplete="off" value={query} placeholder="Search a destination or district" onFocus={()=>setFocused(true)} onChange={e=>{setQuery(e.target.value);setFocused(true);}} onKeyDown={e=>{if(e.key==='Escape')setFocused(false);}}/>{query && <button type="button" aria-label="Clear destination search" onClick={()=>setQuery('')}><X size={18}/></button>}</div>{focused && suggestions.length>0 && <div className="explore-suggestions" aria-label="Destination suggestions"><p>PLACES IN OUR COLLECTION</p>{suggestions.map(d=><Link key={d._id||d.slug} to={`/destinations/${encodeURIComponent(d.slug || d._id)}`} onClick={()=>setFocused(false)}><MapPin size={15}/><span><strong>{d.name}</strong><small>{[d.district,d.region].filter(Boolean).join(' · ') || 'Uttarakhand'}</small></span><ArrowUpRight size={15}/></Link>)}</div>}</div><p className="explore-search-note">Search our listed destinations by name, district or region.</p><div className="explore-filter-row"><div><p>EXPLORE BY INTEREST</p><FilterPills activeFilter={category} onFilterChange={setCategory}/></div><span>{loading && !destinations.length ? 'Loading places…' : `${matches.length} ${matches.length === 1 ? 'place' : 'places'}`}</span></div></div>
    {snapshot && <div role="status" className="explore-cache-notice">Showing a saved public collection from {new Date(snapshot.capturedAt).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}. {snapshot.failed ? <>We couldn’t refresh it; listings may have changed. <button type="button" onClick={refetch}>Retry</button></> : 'Checking for the latest destinations…'}</div>}
    {loading && !destinations.length ? <div className="explore-state" role="status"><span className="explore-spinner"/>Loading destinations…</div> : error && !destinations.length ? <div className="explore-state" role="alert"><strong>Couldn’t load destinations</strong><p>{error}</p><button onClick={refetch}>Try again</button></div> : matches.length ? <><div className="explore-cards">{matches.slice(0,limit).map(place => {const image=sourceImage(place);const path=`/destinations/${encodeURIComponent(place.slug||place._id)}`;return <article key={place._id||place.slug} className="explore-card"><div className="explore-card-media"><Link to={path} aria-label={`Explore ${place.name}`}>{image ? <img src={image} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none';}}/> : <span>Image not available</span>}</Link><FavoriteButton itemType="destination" item={place}/></div><div className="explore-card-copy"><p><MapPin size={13}/> {[place.district,place.region].filter(Boolean).join(' · ') || 'Uttarakhand'}</p><h2><Link to={path}>{place.name}</Link></h2><span>{place.shortDescription || place.description || 'Explore this destination in Uttarakhand.'}</span><Link className="explore-card-link" to={path}>Explore destination <ArrowRight size={15}/></Link></div></article>})}</div>{limit<matches.length && <button className="explore-more" onClick={()=>setLimit(n=>n+12)}>Show more places <ArrowRight size={15}/></button>}</> : <div className="explore-state"><strong>No places found</strong><p>Try a different spelling or choose Show all above.</p><button onClick={clear}>Clear filters</button></div>}
    <div className="explore-end"><div><p>MAKE IT YOUR OWN</p><h2>Every journey begins<br/><em>with a place.</em></h2><span>Save your ideas and create a simple trip plan on this device.</span></div><Link to="/trip-planner">Plan your journey <ArrowUpRight size={16}/></Link></div>
  </section>;
}
