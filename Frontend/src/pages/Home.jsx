import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, MapPin, Mountain, Route, TentTree, Footprints, Landmark, Sparkles, Car } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
const ExploreSection = lazy(() => import('../components/ExploreSection'));
import './home-refined.css';

const places = [
  { name: 'Chopta', district: 'GARHWAL', description: 'Meadows & mountain trails', image: '/assets/chopta.jpg', slug: 'chopta', number: '01' },
  { name: 'Rishikesh', district: 'GARHWAL', description: 'Riverside & slow mornings', image: '/assets/rishikesh.jpg', slug: 'rishikesh', number: '02' },
  { name: 'Nainital', district: 'KUMAON', description: 'Lakes & hillside escapes', image: '/assets/nainital.jpg', slug: 'nainital', number: '03' },
];
const paths = [
  { icon: Mountain, label: '01', title: 'Mountains & trails', description: 'Find fresh air and a different perspective.', to: '/explore' },
  { icon: Landmark, label: '02', title: 'Sacred journeys', description: 'Discover places of faith and reflection.', to: '/spiritual' },
  { icon: Footprints, label: '03', title: 'Stories & culture', description: 'Get to know the spirit of the hills.', to: '/culture' },
  { icon: Sparkles, label: '04', title: 'Things to do', description: 'Make time for a little adventure.', to: '/activities' },
];

export default function Home() {
  const { pathname, hash } = useLocation();
  const isExplore = pathname === '/explore';
  const [featuredRegion, setFeaturedRegion] = useState('All');
  const featuredPlaces = featuredRegion === 'All' ? places : places.filter(place => place.district.toLowerCase() === featuredRegion.toLowerCase());
  useEffect(() => {
    if (isExplore || hash === '#explore') {
      const timer = setTimeout(() => document.getElementById('explore')?.scrollIntoView({ block: 'start' }), 150);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [isExplore, hash]);
  return (
    <div className="home-page">
      <Navbar />
      <main>
        {isExplore ? <Suspense fallback={<div className="explore-route-loading" role="status">Preparing destinations…</div>}><ExploreSection /></Suspense> : <>
          <section className="home-hero" aria-labelledby="hero-title">
            <div className="home-hero-shade" />
            <div className="home-hero-inner">
              <div className="hero-copy">
                <div className="hero-eyebrow"><span /> NAMASTE, UTTARAKHAND</div>
                <h1 id="hero-title">Find your kind<br /><em>of wonder.</em></h1>
                <p>Mountain roads, quiet lakes and stories worth slowing down for. Come find your own Uttarakhand.</p>
                <div className="hero-actions"><Link className="hero-primary" to="/explore">Explore destinations <ArrowUpRight size={17} /></Link><Link className="hero-secondary" to="/trip-planner">Plan your journey <ArrowRight size={17} /></Link></div>
              </div>
              <div className="hero-bottom"><span><MapPin size={15} /> UTTARAKHAND, INDIA</span><a href="#discover">SCROLL TO DISCOVER <ArrowDown size={15} /></a></div>
            </div>
          </section>

          <div className="home-edition"><span>THE HIMALAYAN JOURNAL</span><span>गढ़वाल &nbsp; · &nbsp; कुमाऊँ</span><span>TRAVEL SLOW. LOOK CLOSER.</span></div>
          <section className="intro-strip"><div><span className="intro-icon"><Mountain size={24} /></span><p>Take the road less rushed.<br /><strong>There’s more to the mountains.</strong></p></div><p className="intro-note">A little inspiration for wherever the hills take you next.</p><Link to="/explore">Start exploring <ArrowRight size={16} /></Link></section>

          <section id="discover" className="home-section destinations-section">
            <div className="section-heading"><div><span className="section-kicker">THE PLACES WE LOVE &nbsp; / &nbsp; 01</span><h2>Find a place to <em>begin.</em></h2><p>From peaceful lakes to high mountain trails, there’s a different story around every bend.</p></div><Link to="/explore" className="text-link">View all destinations <ArrowUpRight size={17} /></Link></div>
            <div className="home-discovery-controls"><div className="home-region-filters" role="group" aria-label="Filter featured destinations by region">{['All', 'Garhwal', 'Kumaon'].map(region => <button key={region} type="button" aria-pressed={featuredRegion === region} onClick={() => setFeaturedRegion(region)}>{region === 'All' ? 'All regions' : region}</button>)}</div><p role="status">{featuredPlaces.length} featured {featuredPlaces.length === 1 ? 'place' : 'places'}</p></div>
            <div className="place-grid">{featuredPlaces.map(place => <Link className="place-card" key={place.slug} to={`/destinations/${place.slug}`}><div className="place-image"><img src={place.image} alt="" loading="lazy" /><span className="place-number">{place.number} / 03</span><span className="place-arrow"><ArrowUpRight size={18} /></span></div><div className="place-info"><div><small>{place.district} &nbsp; · &nbsp; UTTARAKHAND</small><h3>{place.name}</h3><p>{place.description}</p></div><span>EXPLORE</span></div></Link>)}</div>
          </section>

          <section className="path-section"><div className="path-inner"><div className="path-heading"><div><span className="section-kicker">YOUR KIND OF JOURNEY &nbsp; / &nbsp; 02</span><h2>There’s more than<br /><em>one way to wander.</em></h2></div><p>Follow your curiosity. There’s a little something here for every kind of traveller.</p></div><div className="path-grid">{paths.map(({ icon: Icon, ...path }) => <Link to={path.to} className="path-card" key={path.title}><div className="path-card-top"><span><Icon size={20} strokeWidth={1.5} /></span><small>{path.label}</small></div><h3>{path.title}</h3><p>{path.description}</p><span className="path-link">EXPLORE <ArrowUpRight size={15} /></span></Link>)}</div></div></section>

          <section className="culture-feature"><div className="culture-inner"><div className="culture-image"><img src="/assets/pahadi-editorial.jpg" alt="Illustration of a Himalayan village and terraced hills" loading="lazy" /></div><div className="culture-copy"><span className="section-kicker">A PLACE WITH A STORY &nbsp; / &nbsp; 03</span><p className="culture-hindi" lang="hi">पहाड़ों से, प्यार से।</p><h2>More than a place.<br /><em>A way of life.</em></h2><p>Beyond the views are the traditions, flavours and stories that make these hills feel like home. Take a closer look at the culture of Garhwal and Kumaon.</p><Link to="/culture" className="culture-link">Explore local culture <ArrowUpRight size={17} /></Link><div className="culture-note"><span>✳</span><p>Travel with curiosity, respect local communities, and leave the mountains as beautiful as you found them.</p></div></div></div></section>

          <section className="journey-section"><div className="journey-inner"><div className="journey-copy"><span className="section-kicker">A JOURNEY THAT’S YOURS &nbsp; / &nbsp; 04</span><h2>A little planning.<br /><em>A lot of possibility.</em></h2><p>Whether you’re dreaming of a weekend away or a longer escape, we’ll help you find a starting point.</p><Link to="/trip-planner" className="journey-button">Start planning <ArrowUpRight size={16} /></Link></div><div className="journey-steps"><Link to="/explore"><span><Compass size={20} /></span><div><small>01 / DISCOVER</small><h3>Find your place</h3><p>Explore mountain towns, trails and peaceful corners.</p></div><ArrowUpRight size={16}/></Link><Link to="/stays"><span><TentTree size={20} /></span><div><small>02 / STAY</small><h3>Make yourself at home</h3><p>Browse places to stay along the way.</p></div><ArrowUpRight size={16}/></Link><Link to="/trip-planner"><span><Route size={20} /></span><div><small>03 / PLAN</small><h3>Make it your own</h3><p>Bring your ideas together, one day at a time.</p></div><ArrowUpRight size={16}/></Link></div></div></section>

          <section className="practical-section"><div className="practical-inner"><div><span className="section-kicker">THE PRACTICAL BITS</span><h2>Ready when you are.</h2><p>Find the essentials to make your mountain journey your own.</p></div><div className="practical-links"><Link to="/stays"><TentTree size={19} /><span><strong>Find a stay</strong><small>Rest a little longer</small></span><ArrowUpRight size={17} /></Link><Link to="/rentals"><Car size={19} /><span><strong>Get around</strong><small>Explore vehicle rentals</small></span><ArrowUpRight size={17} /></Link><Link to="/map"><MapPin size={19} /><span><strong>Open the map</strong><small>See where the road leads</small></span><ArrowUpRight size={17} /></Link></div></div></section>

          <section className="home-final"><span className="section-kicker">COME A LITTLE CLOSER</span><h2>The mountains are<br /><em>waiting for you.</em></h2><p>Find a new perspective in the heart of the Himalayas.</p><Link to="/explore">Explore Uttarakhand <ArrowUpRight size={16} /></Link></section>
        </>}
      </main>
      <Footer />
    </div>
  );
}
