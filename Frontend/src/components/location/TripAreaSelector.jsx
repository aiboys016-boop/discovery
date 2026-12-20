import { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useTravelArea } from '../../context/TravelAreaContext';
import { useDestinations } from '../../hooks/useDestinations';
import './trip-area.css';

// Approximate town centres are used for geographic filtering, not pickup coordinates.
const rentalHubs = [
  { name: 'Kathgodam', slug: 'hub-kathgodam', location: { coordinates: [79.5448, 29.2715] } },
  { name: 'Rudrapur', slug: 'hub-rudrapur', location: { coordinates: [79.4, 28.98] } },
];
export default function TripAreaSelector() {
  const { area, setArea } = useTravelArea();
  const [confirmGps, setConfirmGps] = useState(false);
  const [gpsMessage, setGpsMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const requestId = useRef(0);
  useEffect(() => () => { requestId.current += 1; }, []);
  const cancelRequest = () => { requestId.current += 1; setLocating(false); setConfirmGps(false); setGpsMessage(''); };
  const requestGps = () => {
    setConfirmGps(false);
    if (!navigator.geolocation) { setGpsMessage('Location is not available in this browser.'); return; }
    const id = ++requestId.current;
    setLocating(true); setGpsMessage('Finding your location…');
    navigator.geolocation.getCurrentPosition(position => {
      if (requestId.current !== id) return;
      const { latitude, longitude } = position.coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) { setLocating(false); setGpsMessage('Could not determine a valid location.'); return; }
      setArea({ name: 'Current location', slug: '__gps__', location: { type: 'Point', coordinates: [longitude, latitude] }, isGps: true });
      setLocating(false); setGpsMessage('Using your approximate location for this session.');
    }, error => {
      if (requestId.current !== id) return;
      setLocating(false); setGpsMessage(error.code === 1 ? 'Location permission denied. Choose a destination manually.' : error.code === 3 ? 'Location timed out. Try again or choose a destination.' : 'Location unavailable. Choose a destination manually.');
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  };

  const { destinations, loading } = useDestinations();
  const options = useMemo(() => { const available = destinations.filter(d => d?.name && d?.slug); const hubs = rentalHubs.filter(h => !available.some(d => d.name.trim().toLowerCase() === h.name.toLowerCase())); return [...available, ...hubs].sort((a,b) => a.name.localeCompare(b.name)); }, [destinations]);
  return <div className="trip-area">
    <div className="trip-area-inner">
      <MapPin size={17} aria-hidden="true" />
      <label htmlFor="trip-area-select">Trip destination</label>
      <select id="trip-area-select" value={area?.slug || ''} onChange={event => { cancelRequest(); setArea(options.find(d => d.slug === event.target.value) || null); }}>
        <option value="">All destinations</option>
        {area?.slug && !options.some(o => o.slug === area.slug) && <option value={area.slug}>{area.name}</option>}
        {options.map(d => <option key={d.slug} value={d.slug}>{d.name}{d.district ? ` · ${d.district}` : ''}</option>)}
      </select>
      <span>{area ? `Trip area: ${area.name}. Manual searches can override it; distances use approximate straight-line estimates.` : loading ? 'Loading destinations…' : 'Choose a destination to tailor listings.'}</span>
      <button type="button" className="trip-area-gps" disabled={locating} onClick={() => area && !area.isGps ? setConfirmGps(true) : requestGps()}>
        {locating ? 'Locating…' : 'Use my location for trip'}
      </button>
      {area && <button type="button" onClick={() => { cancelRequest(); setArea(null); }}>Show all</button>}
    </div>
    {confirmGps && <div className="trip-area-confirm" role="group" aria-label="Confirm trip location change">
      <span>Replace {area?.name} with your current location as the trip area?</span>
      <button type="button" onClick={requestGps}>Yes, use my location</button>
      <button type="button" onClick={() => setConfirmGps(false)}>Keep destination</button>
    </div>}
    {gpsMessage && <p className="trip-area-status" role="status">{gpsMessage}</p>}
  </div>;
}
