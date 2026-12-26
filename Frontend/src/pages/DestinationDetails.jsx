import { localItems, widerDistrictItems } from '../utils/travelArea';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Compass, MapPin, Share2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SaveVisit from '../components/planner/SaveVisit';
import { getCachedDestination, getDestinationBySlug, getDestinationRelated, getDestinationSnapshot } from '../api/destinationApi';
import './destination-refined.css';

const safeUrl = value => {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
};
const licenseUrl = image => safeUrl(String(image?.license || '').match(/https?:\/\/[^\s)]+/)?.[0]);
const imageData = image => {
  if (typeof image === 'string') return { url: image };
  if (image && typeof image === 'object') return image;
  return null;
};

// Show only attributed images; filenames and nearby scenery are not proof of a property photo.
function relatedImage(item, type) {
  if (type === 'stay') return null; // A credited landscape does not establish what a property looks like.
  const photo = imageData(item.coverImage);
  if (!photo?.url || !safeUrl(photo.url) || !safeUrl(photo.sourcePage) || !photo.attribution || !photo.license) return null;
  const text = [photo.alt, photo.url, photo.sourcePage].join(' ').toLowerCase();
  if (type === 'stay' && /mongolia|mongol|gorkhi|terelj/.test(text)) return null;
  return photo;
}
function RelatedCard({ item, type, areaPhoto }) {
  const [failed, setFailed] = useState(false);
  const photo = type === 'stay' ? areaPhoto : relatedImage(item, type);
  const id = item.isPartnerListing ? item._id : (item.slug || item._id);
  const path = id ? `/${type === 'stay' ? 'stays' : 'activities'}/${encodeURIComponent(id)}` : `/${type === 'stay' ? 'stays' : 'activities'}`;
  return <article className="destination-related-card">
    <Link to={path} className="destination-related-link">
      <div className="destination-related-image">
        {photo && !failed ? <img src={photo.url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} /> : <div className="destination-photo-placeholder"><Camera size={24} strokeWidth={1.4}/><span>{type === 'stay' ? 'Property photo unavailable' : 'Photo unavailable'}</span></div>}
        <span className="destination-related-label">{type === 'stay' ? 'STAY' : (item.category || 'EXPERIENCE')}</span>
        {type === 'stay' && photo && !failed && <span className="destination-area-label">Nainital view · not the property</span>}
      </div>
      <div className="destination-related-body"><p>{[item.city || item.district, item.region].filter(Boolean).join(' · ') || 'Uttarakhand'}</p><h3>{item.name}</h3><span>{item.shortDescription || 'Explore this listing and confirm details before travelling.'}</span><strong>View {type === 'stay' ? 'stay' : 'experience'} <ArrowUpRight size={15}/></strong></div>
    </Link>
    {type !== 'stay' && photo && !failed && <p className="destination-related-credit">Listing image; location not independently verified · {photo.attribution} · <a href={safeUrl(photo.sourcePage)} target="_blank" rel="noreferrer">Source</a>{licenseUrl(photo) && <> · <a href={licenseUrl(photo)} target="_blank" rel="noreferrer">License</a></>}</p>}
  </article>;
}

export default function DestinationDetails() {
  const { slug } = useParams();
  const [destination, setDestination] = useState(() => getCachedDestination(slug));
  const [related, setRelated] = useState(null);
  const [loading, setLoading] = useState(() => !getCachedDestination(slug));
  const [cachedNotice, setCachedNotice] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [relatedUnavailable, setRelatedUnavailable] = useState(false);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [relatedSlow, setRelatedSlow] = useState(false);
  const [relatedAttempt, setRelatedAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let liveSucceeded = false;
    let liveFailed = false;
    let snapshotResolved = false;
    const cached = getCachedDestination(slug);
    let hasFallback = Boolean(cached);
    setLoading(!cached); setError(''); setDestination(cached);
    setCachedNotice(false); setSnapshot(null); setSlow(false);
    window.scrollTo(0, 0);
    const slowTimer = setTimeout(() => { if (active) setSlow(true); }, 4000);
    const fail = (error) => {
      if (!active) return;
      // An explicit unavailable response must not be overridden by a saved copy.
      if ([403, 404, 410].includes(error?.response?.status)) {
        liveSucceeded = true; setSnapshot(null); setDestination(null); setCachedNotice(false);
        setError('This destination is not available.'); setLoading(false); return;
      }
      liveFailed = true;
      if (hasFallback) { setCachedNotice(true); setLoading(false); }
      else if (snapshotResolved) { setError('Unable to load this destination. Please try again.'); setLoading(false); }
    };
    if (!cached) {
      getDestinationSnapshot(slug).then(saved => {
        if (!active) return;
        snapshotResolved = true;
        if (saved && !liveSucceeded) {
          hasFallback = true;
          setDestination(saved.data); setSnapshot(saved.capturedAt); setLoading(false);
          if (liveFailed) setCachedNotice(true);
        } else if (!saved && liveFailed) {
          setError('Unable to load this destination. Please try again.'); setLoading(false);
        }
      });
    } else snapshotResolved = true;
    getDestinationBySlug(slug).then(result => {
      if (!active) return;
      if (result?.success && result.data) {
        liveSucceeded = true; setDestination(result.data); setSnapshot(null); setCachedNotice(false); setError(''); setLoading(false);
      } else fail();
    }).catch(fail);
    return () => { active = false; clearTimeout(slowTimer); };
  }, [slug, attempt]);

  useEffect(() => {
    let active = true;
    setRelated(null); setRelatedUnavailable(false); setRelatedLoading(true); setRelatedSlow(false);
    const timer = setTimeout(() => { if (active) setRelatedSlow(true); }, 4000);
    getDestinationRelated(slug, { force: relatedAttempt > 0 }).then(result => {
      if (!active) return;
      if (result?.success && result.data) setRelated(result.data);
      else setRelatedUnavailable(true);
    }).catch(() => { if (active) setRelatedUnavailable(true); }).finally(() => { if (active) setRelatedLoading(false); });
    return () => { active = false; clearTimeout(timer); };
  }, [slug, relatedAttempt]);

  const photos = useMemo(() => {
    const seen = new Set();
    return [destination?.coverImage, ...(Array.isArray(destination?.gallery) ? destination.gallery : []), ...(Array.isArray(destination?.images) ? destination.images : [])]
      .map(imageData).filter(image => {
        const url = image?.url;
        if (!url || seen.has(url)) return false;
        seen.add(url); return true;
      }).slice(0, 6);
  }, [destination]);

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: destination.name, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* A cancelled share is not an error. */ }
  }

  if (loading || error || !destination) return <div className="home-page"><Navbar /><main className="destination-loading"><p className="destination-kicker">DISCOVER UTTARAKHAND</p><h1>{loading ? 'Finding your destination…' : 'Destination unavailable'}</h1>{loading && <p role="status">{slow ? 'The destination service is taking longer than usual. Please wait…' : 'Loading destination details…'}</p>}{error && <><p role="alert">{error}</p><button type="button" className="destination-retry" onClick={() => setAttempt(n => n + 1)}>Try again</button></>}<Link to="/explore"><ArrowLeft size={15} /> Back to destinations</Link></main><Footer /></div>;

  const source = safeUrl(destination.sourcePageUrl || destination.sourceUrl);
  const planLink = `/trip-planner?destination=${encodeURIComponent(destination.name)}`;
  const stays = Array.isArray(related?.stays) ? localItems(related.stays, destination).slice(0, 4) : [];
  const areaPhoto = slug === 'nainital' ? { url: `${import.meta.env.BASE_URL}assets/nainital-area-skalvanov.jpg` } : null;
  const activities = Array.isArray(related?.thingsToDo) ? localItems(related.thingsToDo, destination).slice(0, 4) : [];
  const widerActivities = widerDistrictItems(Array.isArray(related?.thingsToDo) ? related.thingsToDo : [], destination).slice(0, 4);
  const widerStays = widerDistrictItems(Array.isArray(related?.stays) ? related.stays : [], destination).slice(0, 4);
  const highlights = Array.isArray(destination.highlights) ? destination.highlights.filter(item => typeof item === 'string' && item.trim()).slice(0, 6) : [];
  const description = destination.description || destination.shortDescription;
  const heroPhoto = photos[0];
  const displayPhotoUrl = photo => areaPhoto && photo?.sourcePage === 'https://commons.wikimedia.org/wiki/File:Nainital_metro.jpg' ? areaPhoto.url : photo?.url;

  return <div className="home-page destination-page">
    <Navbar />
    <main>
      {(snapshot || cachedNotice) && <p role="status" className="destination-cache-notice">{snapshot ? `Showing a saved public copy from ${new Date(snapshot).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' })}. ` : 'Showing recently loaded information. '}{cachedNotice ? <>We couldn’t refresh this destination. <button onClick={() => setAttempt(n => n + 1)}>Retry</button></> : 'Checking for the latest details…'}</p>}
      <div className="destination-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/explore">Explore</Link>{destination.district && <><span>/</span><span>{destination.district}</span></>}<span>/</span><strong>{destination.name}</strong></div>
      <section className="destination-hero">
        {heroPhoto?.url && <img className="destination-hero-image" src={displayPhotoUrl(heroPhoto)} alt="" onError={event => { event.currentTarget.style.display = 'none'; }} />}
        <div className="destination-hero-overlay" />
        <div className="destination-hero-inner"><div className="destination-hero-copy">
          <p className="destination-hero-kicker"><span /> {destination.region || 'UTTARAKHAND'} &nbsp; / &nbsp; DESTINATION GUIDE</p>
          <h1>{destination.name}</h1>
          {destination.district && <p className="destination-place"><MapPin size={15} /> {destination.district}, Uttarakhand</p>}
          <p className="destination-intro">{destination.shortDescription || 'Discover this destination in Uttarakhand and start planning your journey.'}</p>
          <div className="destination-actions"><Link className="destination-primary" to={planLink}>Plan a trip <ArrowUpRight size={17} /></Link><button type="button" onClick={share}><Share2 size={16} /> {copied ? 'Link copied' : 'Share'}</button></div>
        </div>{heroPhoto?.attribution && <p className="destination-photo-credit">Photo: {heroPhoto.attribution}{heroPhoto.license && <> · {licenseUrl(heroPhoto) ? <a href={licenseUrl(heroPhoto)} target="_blank" rel="noreferrer">{heroPhoto.license.replace(/\s*\(https?:[^)]*\)/, '')}</a> : heroPhoto.license}</>}{safeUrl(heroPhoto.sourcePage) && <> · <a href={safeUrl(heroPhoto.sourcePage)} target="_blank" rel="noreferrer">Source</a></>}</p>}</div>
      </section>
      <div className="destination-tabs"><nav aria-label="On this page"><a href="#overview">Overview</a><a href="#photos">Photos</a><a href="#experiences">Experiences</a><a href="#stays">Stays</a><a href="#plan">Plan your visit</a></nav></div>
      <div className="destination-shell">
        <section className="destination-brief" aria-label="Quick trip links">
          <div><p className="destination-kicker">PLAN THE ESSENTIALS</p><h2>Your visit, <em>at a glance.</em></h2><p>Explore your options and confirm details before travelling.</p></div>
          <div className="destination-brief-links">
            <a href="#stays"><span>01 / STAY</span><strong>Explore related stays <ArrowUpRight size={16} /></strong><small>Check location and availability</small></a>
            <Link to={`/rentals?${new URLSearchParams({ city: destination.name })}`}><span>02 / GET AROUND</span><strong>Find rentals in {destination.name} <ArrowUpRight size={16} /></strong><small>Search listings by place name</small></Link>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${destination.name}, Uttarakhand`)}`} target="_blank" rel="noopener noreferrer"><span>03 / FIND YOUR WAY</span><strong>Open Google Maps <ArrowUpRight size={16} /></strong><small>Opens an external map search</small></a>
          </div>
        </section>
        <section id="overview" className="destination-overview destination-anchor"><div className="destination-content"><p className="destination-kicker">THE DESTINATION &nbsp; / &nbsp; 01</p><h2>Get to know <em>{destination.name}.</em></h2><p className="destination-body">{description || 'A description is not available yet.'}</p>{source && <a className="destination-source" href={source} target="_blank" rel="noreferrer">Read the source <ArrowUpRight size={14} /></a>}{highlights.length > 0 && <div className="destination-highlights"><p>IN THIS STORY</p><div>{highlights.map(item => <span key={item}>{item}</span>)}</div></div>}</div><aside className="destination-facts"><p className="destination-kicker">AT A GLANCE</p><dl><div><dt>Region</dt><dd>{destination.region || 'Not available'}</dd></div><div><dt>District</dt><dd>{destination.district || 'Not available'}</dd></div><div><dt>Best time to visit</dt><dd>{destination.bestTimeToVisit || 'Check locally'}</dd></div><div><dt>Suggested duration</dt><dd>{destination.idealDuration || destination.duration || 'Not available'}</dd></div></dl><p>Conditions and access can change. Check current local guidance before travelling.</p></aside></section>
        <section id="photos" className="destination-section destination-anchor"><div className="destination-heading"><div><p className="destination-kicker">A CLOSER LOOK &nbsp; / &nbsp; 02</p><h2>Scenes from <em>{destination.name}.</em></h2></div><span><Camera size={15} /> {photos.length} {photos.length === 1 ? 'photo' : 'photos'}</span></div>{photos.length ? <div className="destination-gallery">{photos.map((photo, index) => <figure key={photo.url}><a className="destination-gallery-image" href={safeUrl(photo.sourcePage) || photo.url} target="_blank" rel="noreferrer" aria-label={`Open photo ${index + 1} source`}><img src={displayPhotoUrl(photo)} alt={photo.alt || `${destination.name}, photo ${index + 1}`} loading="lazy" onError={event => { event.currentTarget.style.visibility = 'hidden'; }} /><span>VIEW PHOTO <ArrowUpRight size={14}/></span></a><figcaption>{photo.attribution || 'Image attribution unavailable'}{safeUrl(photo.sourcePage) && <> · <a href={safeUrl(photo.sourcePage)} target="_blank" rel="noreferrer">Source</a></>}{photo.license && <> · {licenseUrl(photo) ? <a href={licenseUrl(photo)} target="_blank" rel="noreferrer">{photo.license.replace(/\s*\(https?:[^)]*\)/, '')}</a> : photo.license}</>}</figcaption></figure>)}</div> : <p className="destination-empty">Photos are not available yet.</p>}</section>
        <section id="experiences" className="destination-section destination-anchor"><div className="destination-heading"><div><p className="destination-kicker">FOLLOW YOUR CURIOSITY &nbsp; / &nbsp; 03</p><h2>Things to <em>explore.</em></h2><p>Matches are within 25 km in a straight line and in the same district when known, or match the place name when coordinates are unavailable. Road distances and access may differ.</p></div><Link to="/activities">All experiences <ArrowUpRight size={15} /></Link></div>{relatedLoading ? <p className="destination-empty" role="status">{relatedSlow ? 'Experiences are taking longer than usual…' : 'Loading experiences…'}</p> : relatedUnavailable ? <p className="destination-empty">Experiences could not be loaded. <button className="destination-inline-retry" onClick={() => setRelatedAttempt(n => n + 1)}>Try again</button></p> : activities.length ? <div className="destination-related-grid">{activities.map(item => <RelatedCard key={item._id || item.slug} item={item} type="activity" />)}</div> : <p className="destination-empty">No matching experiences found. Explore the wider catalog.</p>}</section>
        <section id="stays" className="destination-section destination-anchor"><div className="destination-heading"><div><p className="destination-kicker">STAY A LITTLE LONGER &nbsp; / &nbsp; 04</p><h2>A place to <em>pause.</em></h2><p>Matches are within 25 km in a straight line and in the same district when known, or match the place name when coordinates are unavailable. Confirm access, prices and availability.</p></div><Link to={`/stays?location=${encodeURIComponent(destination.name)}`}>Explore stays <ArrowUpRight size={15} /></Link></div>{relatedLoading ? <p className="destination-empty" role="status">{relatedSlow ? 'Stays are taking longer than usual…' : 'Loading stays…'}</p> : relatedUnavailable ? <p className="destination-empty">Stays could not be loaded. <button className="destination-inline-retry" onClick={() => setRelatedAttempt(n => n + 1)}>Try again</button></p> : stays.length ? <><div className="destination-related-grid">{stays.map(item => <RelatedCard key={item._id || item.slug} item={item} type="stay" areaPhoto={areaPhoto} />)}</div>{areaPhoto && <p className="destination-area-credit">Nainital destination view by Skalvanov, compressed from the original · <a href="https://commons.wikimedia.org/wiki/File:Nainital_metro.jpg" target="_blank" rel="noreferrer">Source</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. This image does not show the properties or necessarily their immediate surroundings.</p>}</> : <p className="destination-empty">No matching stays found. Explore the wider catalog.</p>}</section>
        {!relatedLoading && !relatedUnavailable && (widerActivities.length > 0 || widerStays.length > 0) && <section className="destination-section destination-wider" aria-labelledby="wider-region-title"><div className="destination-heading"><div><p className="destination-kicker">EXPLORE THE WIDER REGION</p><h2 id="wider-region-title">More in <em>{destination.district} district.</em></h2><p>These listings share a district, but may be far away or have an unconfirmed location. Check the route and access locally.</p></div></div>{widerActivities.length > 0 && <><h3>Experiences in the wider district</h3><div className="destination-related-grid">{widerActivities.map(item => <RelatedCard key={item._id || item.slug} item={item} type="activity" />)}</div></>}{widerStays.length > 0 && <><h3>Stays in the wider district</h3><div className="destination-related-grid">{widerStays.map(item => <RelatedCard key={item._id || item.slug} item={item} type="stay" />)}</div></>}</section>}
        <SaveVisit name={destination.name} path={`/destinations/${slug}`} /><section id="plan" className="destination-plan destination-anchor"><div><p className="destination-kicker">THE JOURNEY STARTS HERE</p><h2>Make the mountains<br /><em>your own.</em></h2><p>Create a simple trip outline, then check local routes, permissions and conditions before you go.</p><Link to={planLink}>Start planning <ArrowRight size={16} /></Link></div><div className="destination-plan-mark"><Compass size={42} strokeWidth={1} /><span>TRAVEL THOUGHTFULLY</span></div></section>
      </div>
    </main><Footer />
  </div>;
}
