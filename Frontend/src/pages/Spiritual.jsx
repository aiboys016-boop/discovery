import { useSlowLoading } from '../hooks/useSlowLoading';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSpiritualPlaces } from '../hooks/useSpiritual';
import { getCardImages } from '../utils/imageHelpers';
import './spiritual-editorial.css';

export default function Spiritual() {
  const { places, loading, error, refetch } = useSpiritualPlaces();
  const slowLoading = useSlowLoading(loading);
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(12);
  const filtered = useMemo(() => { const q = query.trim().toLowerCase(); return places.filter(item => !q || [item.name,item.district,item.region,item.category].some(value => String(value || '').toLowerCase().includes(q))); }, [places, query]);
  return <div className="spiritual-page"><Navbar/><main><section className="spiritual-hero"><div><p>FAITH · HERITAGE · HIMALAYAS</p><h1>Journeys of<br/><em>the spirit.</em></h1><span>From ancient temples to quiet mountain shrines, discover places of faith and the stories that surround them.</span><a href="#sacred-places">Explore sacred places <ArrowRight size={16}/></a></div><div className="spiritual-hero-note"><span>UTTARAKHAND, INDIA</span><strong>Travel with curiosity.<br/>Visit with respect.</strong></div></section>
    <section className="spiritual-content" id="sacred-places"><div className="spiritual-heading"><div><p>THE SACRED LANDSCAPE</p><h2>Places with a story to tell.</h2><span>Explore the temples and sacred places in our collection.</span></div><Link to="/map?category=spiritual">Explore on the map <ArrowRight size={15}/></Link></div><div className="spiritual-tools"><label><Search size={17}/><span className="sr-only">Search sacred places</span><input value={query} onChange={e => {setQuery(e.target.value);setVisible(12);}} placeholder="Search by name or district"/></label><span>{loading ? 'Loading places…' : `${filtered.length} places`}</span></div>
    {loading ? <div className="spiritual-state" role="status">{slowLoading ? 'The places service is taking longer than usual. Please wait…' : 'Loading sacred places…'}</div> : error ? <div className="spiritual-state" role="alert"><strong>We couldn’t load these places.</strong><p>Please try again in a moment.</p><button onClick={refetch}>Try again</button></div> : filtered.length === 0 ? <div className="spiritual-state"><strong>No places found.</strong><p>Try another name or district.</p><button onClick={() => setQuery('')}>Clear search</button></div> : <><div className="spiritual-grid">{filtered.slice(0,visible).map(item => {const image = getCardImages(item)[0]; const src = typeof image === 'string' ? image : image?.url; return <article className="sacred-card" key={item._id || item.slug}><Link to={`/spiritual/${encodeURIComponent(item.slug || item._id)}`}><div className="sacred-image">{src && <img src={src} alt="" loading="lazy"/>}<span>{item.category || 'Sacred place'}</span></div><div className="sacred-copy"><p><MapPin size={13}/>{[item.district,item.region].filter(Boolean).join(', ') || 'Uttarakhand'}</p><h3>{item.name}</h3><div>{item.shortDescription || item.description || 'Discover this sacred place in Uttarakhand.'}</div><strong>Explore this place <ArrowRight size={15}/></strong></div></Link></article>})}</div>{visible < filtered.length && <button className="spiritual-more" onClick={() => setVisible(n => n+12)}>Show more places</button>}</>}
    <div className="spiritual-note"><strong>A thoughtful visit</strong><span>Local customs, access and opening times can change. Check locally before travelling and respect the community and place.</span></div></section></main><Footer/></div>;
}
