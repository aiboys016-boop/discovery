import { useTravelArea } from '../context/TravelAreaContext';
import { geoPoint, belongsToArea } from '../utils/travelArea';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Crosshair, Layers, List, LocateFixed, MapPin, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import MapLibreCanvas from '../components/map/MapLibreCanvas';
import { getDestinations } from '../api/destinationApi';
import { getSpiritualPlaces } from '../api/spiritualApi';
import { getActivities } from '../api/activityApi';
import { getStays } from '../api/stayApi';
import { getRentals } from '../api/rentalApi';
import { useMapStore } from '../store/mapStore';
import { createMapSearch, filterMapLocations, normalizeMapLocation, refineMapLocations, straightLineKm } from '../utils/mapLocations';
import './map-editorial.css';

const sources = [
  { type:'destination', label:'Destinations', load:getDestinations },
  { type:'spiritual', label:'Spiritual', load:getSpiritualPlaces },
  { type:'activity', label:'Experiences', load:getActivities },
  { type:'stay', label:'Stays', load:getStays },
  { type:'rental', label:'Rentals', load:getRentals },
];
const categories = [{ type:'all', label:'All places' }, ...sources];
const colors = { destination:'#1a4331', spiritual:'#c08457', activity:'#2563eb', stay:'#7c3aed', rental:'#0f766e' };

export default function MapPage() {
  const [params] = useSearchParams();
  const { area } = useTravelArea();
  const initialCategory = params.get('category');
  const filterDialogRef = useRef(null);
  const [district, setDistrict] = useState('');
  const [nearby, setNearby] = useState(false);
  const [query, setQuery] = useState(() => params.get('q') || '');
  const [category, setCategory] = useState(() => categories.some(c => c.type === initialCategory) ? initialCategory : 'all');
  const [collections, setCollections] = useState({});
  const [statuses, setStatuses] = useState({});
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState(null);
  const [flyCoords, setFlyCoords] = useState(null);
  const [mobileList, setMobileList] = useState(false);
  const [visible, setVisible] = useState(40);
  const [style, setStyle] = useState('map');
  const [layersOpen, setLayersOpen] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const [resetView, setResetView] = useState(0);
  useEffect(() => { const coords = geoPoint(area?.location); if (coords) setFlyCoords(coords); }, [area]);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const locate = () => {
    if (!navigator.geolocation) { setLocationMessage('Location is not supported by this browser.'); return; }
    setLocating(true); setLocationMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(position => {
      if (!mounted.current) return;
      setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
      setLocationMessage('Your approximate location is shown.'); setLocating(false); setMobileList(false);
    }, error => {
      if (!mounted.current) return;
      setLocationMessage(error.code === 1 ? 'Location permission was denied. Allow it in browser settings to try again.' : error.code === 3 ? 'Location request timed out. Please try again.' : 'Your location is unavailable. Please try again.');
      setLocating(false);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  };
  const openAddToTripModal = useMapStore(state => state.openAddToTripModal);

  useEffect(() => {
    let active = true;
    setStatuses(Object.fromEntries(sources.map(source => [source.type, 'loading'])));
    sources.forEach(source => source.load().then(result => {
      if (!active) return;
      if (!result?.success || !Array.isArray(result.data)) throw new Error('Data unavailable');
      const seen = new Set();
      const items = result.data.flatMap(raw => {
        const item = normalizeMapLocation(raw, source.type);
        if (!item || seen.has(item.id)) return [];
        seen.add(item.id); return [item];
      });
      setCollections(previous => ({ ...previous, [source.type]: items }));
      setStatuses(previous => ({ ...previous, [source.type]: 'ready' }));
    }).catch(() => { if (active) setStatuses(previous => ({ ...previous, [source.type]: 'error' })); }));
    return () => { active = false; };
  }, [retry]);
  useEffect(() => { setVisible(40); setSelected(null); }, [query, category, district, nearby]);
  const locations = useMemo(() => sources.flatMap(source => collections[source.type] || []), [collections]);
  const searchIndex = useMemo(() => createMapSearch(locations), [locations]);
  const districts = useMemo(() => [...new Set(locations.map(place => place.district?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [locations]);
  const filtered = useMemo(() => { const found = refineMapLocations(filterMapLocations(locations, query, category, searchIndex), district, nearby && userLocation ? [userLocation.lat, userLocation.lng] : null); return area && !query && !district && !nearby ? found.filter(loc => belongsToArea({ ...loc, location: { coordinates: [loc.coordinates[1], loc.coordinates[0]] } }, area)) : found; }, [locations, query, category, searchIndex, district, nearby, userLocation, area]);
  const distanceFor = loc => userLocation ? straightLineKm([userLocation.lat, userLocation.lng], loc.coordinates) : null;
  const formatDistance = km => km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
  const resetFilters = () => { setDistrict(''); setNearby(false); setCategory('all'); setQuery(''); };
  const counts = useMemo(() => Object.fromEntries(sources.map(source => [source.type, (collections[source.type] || []).length])), [collections]);
  const failed = sources.filter(source => statuses[source.type] === 'error');
  const pending = sources.some(source => !statuses[source.type] || statuses[source.type] === 'loading');
  const choose = useCallback(loc => { setSelected(loc); setFlyCoords([...loc.coordinates]); setMobileList(false); }, []);
  const selectOnMap = useCallback(loc => { setSelected(loc); setFlyCoords(null); }, []);
  const onFallback = useCallback(() => setTileError(true), []);
  const save = () => { if (!selected) return; openAddToTripModal({ id: selected.rawId, slug: selected.link.split('/').pop(), name: selected.name, type: selected.type === 'destination' ? 'destination' : selected.type === 'stay' ? 'stay' : selected.type === 'rental' ? 'rental' : selected.type === 'spiritual' ? 'spiritual' : 'activity' }); };
  return <div className="map-page"><Navbar /><main className="map-main">
    <div className="map-intro"><div><p>THE HIMALAYAN ATLAS</p><h1>Find your way around.</h1><span>Explore places across Uttarakhand, one stop at a time.</span></div><Link to="/trip-planner">My trip <ArrowUpRight size={15} /></Link></div>
    <div className="map-toolbar"><div className="map-search"><Search size={17} aria-hidden="true" /><label htmlFor="map-search-input" className="sr-only">Search places or districts</label><input id="map-search-input" value={query} onChange={e => { setQuery(e.target.value); if (window.innerWidth < 900) setMobileList(true); }} placeholder="Search your places, town or district" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}</div><div className="map-filters" aria-label="Map categories">{categories.map(c => <button key={c.type} type="button" aria-pressed={category === c.type} onClick={() => setCategory(c.type)}>{c.label}<span>{c.type === 'all' ? locations.length : counts[c.type] || 0}</span></button>)}</div><button className="map-filter-trigger" type="button" onClick={() => filterDialogRef.current?.showModal()}><SlidersHorizontal size={16} /> Filters {(district || nearby) && <span>{Number(Boolean(district)) + Number(nearby)}</span>}</button></div>
    <dialog ref={filterDialogRef} className="map-filter-dialog" aria-labelledby="map-filter-heading"><div className="map-filter-dialog-head"><div><p>PERSONALISE YOUR MAP</p><h2 id="map-filter-heading">Find your kind of place.</h2></div><button type="button" aria-label="Close filters" onClick={() => filterDialogRef.current?.close()}><X size={19}/></button></div><div className="map-filter-dialog-body"><label htmlFor="map-district">District</label><p>Explore places from a particular district.</p><select id="map-district" value={district} onChange={e => setDistrict(e.target.value)}><option value="">All districts</option>{districts.map(value => <option key={value} value={value}>{value}</option>)}</select><div className="map-filter-nearby"><div><strong>Closest first</strong><p>Sort by straight-line distance, not driving distance.</p></div><input type="checkbox" aria-label="Sort closest first" checked={nearby} disabled={!userLocation} onChange={e => setNearby(e.target.checked)}/></div>{!userLocation && <button type="button" className="map-filter-location" onClick={locate} disabled={locating}><LocateFixed size={15}/>{locating ? 'Finding location…' : 'Use my location to sort nearby'}</button>}{locationMessage && <p role="status" className="map-filter-status">{locationMessage}</p>}<p className="map-filter-privacy">Your location is requested only when you choose. It is not sent to our catalog API.</p></div><div className="map-filter-dialog-actions"><button type="button" onClick={resetFilters}>Clear all</button><button type="button" onClick={() => filterDialogRef.current?.close()}>Show {filtered.length} {filtered.length === 1 ? 'place' : 'places'}</button></div></dialog>
    {(failed.length > 0 || pending) && <div className="map-data-status" role="status">{failed.length ? <><span>Some places couldn’t load: {failed.map(s => s.label).join(', ')}. Results may be incomplete.</span><button type="button" onClick={() => setRetry(n => n + 1)}>Retry</button></> : <span>Loading more places…</span>}</div>}
    <div className="map-workspace"><aside className={`map-results ${mobileList ? 'is-open' : ''}`} aria-label="Map search results"><div className="map-results-header"><div><p>EXPLORE THE MAP</p><h2>Places to discover</h2><span>{filtered.length} {filtered.length === 1 ? 'place' : 'places'} with coordinates</span></div><button className="map-mobile-back" type="button" onClick={() => setMobileList(false)}><MapIcon size={15} /> Show map</button></div>
      {filtered.length ? <div className="map-result-scroll">{filtered.slice(0,visible).map(loc => <button key={loc.id} type="button" className={`map-result ${selected?.id === loc.id ? 'is-selected' : ''}`} onClick={() => choose(loc)}><span className="map-result-symbol" style={{'--map-dot':colors[loc.type]}}><MapPin size={17} /></span><span><small>{loc.type}</small><strong>{loc.name}</strong><em>{[loc.city,loc.district].filter((v,i,a) => v && a.indexOf(v) === i).join(', ') || 'Uttarakhand'}{loc.isApproximate ? ' · Approximate location' : ''}{nearby && distanceFor(loc) !== null ? ` · ${formatDistance(distanceFor(loc))} away` : ''}</em></span><ArrowRight size={15} className="map-result-arrow" /></button>)}{visible < filtered.length && <button type="button" className="map-show-more" onClick={() => setVisible(n => n + 40)}>Show more places</button>}</div> : <div className="map-empty"><Compass size={25} /><strong>{pending ? 'Loading places…' : 'No places found'}</strong><p>Try a different search or category.</p><button type="button" onClick={() => { resetFilters(); }}>Clear filters</button></div>}
      <p className="map-results-footnote">{nearby ? 'Distances are straight-line estimates, not road distances.' : 'Search covers our listed places with mapped coordinates.'}</p></aside>
      <div className="map-canvas-wrap"><MapLibreCanvas locations={filtered} styleKey={style} flyCoords={flyCoords} activeId={selected?.id || null} onSelect={selectOnMap} onStyleFallback={onFallback} userLocation={userLocation} resetView={resetView} />
        {tileError && <div className="map-tile-status" role="status">The preferred map style couldn’t load; a fallback may be shown. <button onClick={() => { setTileError(false); setStyle(style === 'map' ? 'terrain' : 'map'); }}>Try another style</button></div>}
        <button type="button" className="map-mobile-list" onClick={() => setMobileList(true)}><List size={16} /> Show places <span>{filtered.length}</span></button>
        <div className="map-utility-controls"><button type="button" onClick={locate} disabled={locating} aria-label="Show my location" title="Show my location"><LocateFixed size={17}/><span>{locating ? 'Locating…' : 'My location'}</span></button><button type="button" onClick={() => { setResetView(n => n + 1); setSelected(null); setMobileList(false); }} aria-label="Reset map view" title="Reset map view"><Crosshair size={17}/><span>Reset view</span></button></div>
        {locationMessage && <div className="map-location-message" role="status">{locationMessage}<button type="button" aria-label="Dismiss location message" onClick={() => setLocationMessage('')}><X size={14}/></button></div>}
        <div className="map-layers"><button type="button" aria-expanded={layersOpen} onClick={() => setLayersOpen(!layersOpen)}><Layers size={15} /> Map style</button>{layersOpen && <div>{[['map','Standard'],['terrain','Light'],['satellite','Satellite']].map(([key,label]) => <button type="button" key={key} aria-pressed={style === key} onClick={() => { setStyle(key); setTileError(false); setLayersOpen(false); }}>{label}</button>)}</div>}</div>
        {selected && <section className="map-selected" aria-label="Selected place"><button type="button" aria-label="Close selected place" className="map-selected-close" onClick={() => setSelected(null)}><X size={16} /></button>{selected.image && <img className="map-selected-image" src={selected.image} alt="" onError={e => { e.currentTarget.style.display = 'none'; }}/>}<p style={{color:colors[selected.type]}}>{selected.categoryLabel}</p><h2>{selected.name}</h2><span><MapPin size={13} /> {[selected.city, selected.district].filter((v,i,a)=>v && a.indexOf(v)===i).join(', ') || 'Uttarakhand'}</span>{selected.isApproximate && <small>Location is approximate. Confirm locally.</small>}{nearby && distanceFor(selected) !== null && <small>{formatDistance(distanceFor(selected))} away in a straight line</small>}{selected.description && <p className="map-selected-description">{selected.description}</p>}<div><Link to={selected.link}>View details <ArrowUpRight size={14} /></Link><button type="button" onClick={save}>Save to trip</button></div></section>}
      </div></div><div className="map-legend" aria-label="Map marker legend"><strong>MAP KEY</strong>{sources.map(source => <span key={source.type}><i style={{background:colors[source.type]}} />{source.label}</span>)}</div><p className="map-disclaimer">Map locations may be approximate. This map does not provide live road conditions or navigation.</p>
  </main></div>;
}
