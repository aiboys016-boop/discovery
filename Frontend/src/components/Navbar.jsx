import TripAreaSelector from './location/TripAreaSelector';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Menu, Mountain, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import './site-shell.css';

const links = [
  { label: 'Explore', hindi: 'खोजें', to: '/explore' },
  { label: 'Stays', hindi: 'ठहराव', to: '/stays' },
  { label: 'Rentals', hindi: 'वाहन किराया', to: '/rentals' },
  { label: 'Experiences', hindi: 'अनुभव', to: '/activities' },
  { label: 'Map', hindi: 'नक्शा', to: '/map' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const { pathname } = useLocation();
  const { isAuthenticated, currentUser } = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  if (['/login', '/register', '/admin', '/partner'].some(path => pathname.startsWith(path))) return null;
  const accountLabel = lang === 'hi' ? (isAuthenticated ? 'मेरा खाता' : 'साइन इन') : (isAuthenticated ? 'My account' : 'Sign in');
  const accountTo = !isAuthenticated ? '/login' : currentUser?.role === 'admin' ? '/admin' : currentUser?.role === 'partner' ? '/partner' : '/profile';
  return (
    <>
    <header className="shell-header">
      <div className="shell-header-inner">
        <Link to="/" className="shell-brand" aria-label="Discovery Uttarakhand home">
          <span className="shell-brand-mark" aria-hidden="true"><Mountain size={22} strokeWidth={1.7} /></span>
          <span className="shell-brand-text"><strong>discovery<span>.</span></strong><small>UTTARAKHAND</small></span>
        </Link>
        <nav className="shell-nav" aria-label="Main navigation">
          {links.map(link => <NavLink key={link.to} to={link.to} className={({ isActive }) => `shell-nav-link${isActive ? ' is-current' : ''}`}>{lang === 'hi' ? link.hindi : link.label}</NavLink>)}
        </nav>
        <div className="shell-actions">
          <button className="shell-language" type="button" onClick={toggleLanguage} title="Only navigation links are translated" aria-label={lang === 'en' ? 'Switch navigation to Hindi; page content may remain in English' : 'Switch navigation to English'}>{lang === 'en' ? 'हिन्दी' : 'English'} <span>{lang === 'en' ? 'menu' : 'मेनू'}</span></button>
          <Link className="shell-account" to={accountTo} aria-label={accountLabel}><UserRound size={18} strokeWidth={1.7} aria-hidden="true" /><span>{accountLabel}</span></Link>
          <Link className="shell-plan" to="/trip-planner">{lang === 'hi' ? 'यात्रा की योजना' : 'Plan your trip'} <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <button ref={menuButton} className="shell-menu-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="shell-mobile-menu" onClick={() => setOpen(value => !value)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      <nav id="shell-mobile-menu" className="shell-mobile-menu" aria-label="Mobile navigation" hidden={!open}>
        <div className="shell-mobile-heading"><p className="shell-mobile-label">DISCOVER UTTARAKHAND</p><p>{lang === 'hi' ? 'अगली यात्रा कहाँ?' : 'Where will you go next?'}</p></div>
        {links.map(link => <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>{lang === 'hi' ? link.hindi : link.label}<ArrowUpRight size={16} aria-hidden="true" /></NavLink>)}
        <Link to={accountTo} onClick={() => setOpen(false)}>{accountLabel}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        <Link className="shell-mobile-cta" to="/trip-planner" onClick={() => setOpen(false)}>{lang === 'hi' ? 'यात्रा की योजना' : 'Plan your trip'} <ArrowRight size={16} aria-hidden="true" /></Link>
      </nav>
    </header>
    {['/explore', '/rentals', '/stays', '/activities', '/map'].includes(pathname) && <TripAreaSelector />}
    </>
  );
}
