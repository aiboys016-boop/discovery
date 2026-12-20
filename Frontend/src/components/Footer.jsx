import { Link } from 'react-router-dom';
import { ArrowUpRight, Mountain, Phone } from 'lucide-react';
import './site-shell.css';

const columns = [
  { title: 'Discover', links: [['Destinations', '/explore'], ['Stays', '/stays'], ['Rentals', '/rentals'], ['Experiences', '/activities']] },
  { title: 'Plan your journey', links: [['Trip planner', '/trip-planner'], ['Explore the map', '/map'], ['Culture', '/culture'], ['Spiritual journeys', '/spiritual']] },
  { title: 'Useful links', links: [['Local guides', '/guides'], ['Partner with us', '/partner/login'], ['My account', '/profile'], ['Safety information', '/trekker']] },
];

export default function Footer() {
  return (
    <footer className="shell-footer">
      <div className="shell-footer-inner">
        <div className="shell-footer-intro">
          <div><span className="shell-footer-eyebrow"><Mountain size={15} aria-hidden="true" /> THE MOUNTAINS ARE CALLING</span><h2>Find your own way <em>up here.</em></h2></div>
          <Link to="/explore" className="shell-footer-explore">Explore Uttarakhand <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="shell-footer-main">
          <div className="shell-footer-about">
            <Link to="/" className="shell-brand shell-brand-light" aria-label="Discovery Uttarakhand home"><img src="/logo.png" alt="" /><span className="shell-brand-text"><strong>discovery<span>.</span></strong><small>UTTARAKHAND</small></span></Link>
            <p>A little closer to the places, people and stories of the mountains. Travel thoughtfully, wherever the road takes you.</p>
            <span className="shell-footer-location">ROOTED IN THE HIMALAYAS</span>
          </div>
          <div className="shell-footer-columns">{columns.map(column => <div key={column.title}><h3>{column.title}</h3><ul>{column.links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul></div>)}</div>
        </div>
        <div className="shell-footer-bottom"><span>© {new Date().getFullYear()} Discovery Uttarakhand</span><span>Travel thoughtfully. Leave places better.</span><a href="tel:112"><Phone size={13} aria-hidden="true" /> Emergency in India: 112</a></div>
      </div>
    </footer>
  );
}
