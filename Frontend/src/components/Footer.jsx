import React from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, Mail, AlertTriangle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white text-slate-800 border-t border-stone-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-stone-200/70">
          {/* Brand & Helpline */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 shrink-0">
              <img
                src="/logo.png"
                alt="Discovery Uttarakhand"
                className="w-8 h-8 object-contain rounded-lg border border-stone-200 bg-white p-0.5 shrink-0"
              />
              <span className="text-sm font-black text-[#0f3d2e] tracking-tight whitespace-nowrap">
                Discovery Uttarakhand
              </span>
            </Link>
            <p className="text-xs text-stone-500 leading-relaxed max-w-xs">
              Verified stays, vehicle rentals, mountain guides, and real-time safety across Uttarakhand.
            </p>
            <div className="space-y-1 text-xs text-stone-600 pt-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#0f3d2e]">
                <PhoneCall size={12} className="shrink-0" />
                <span>Helpline: 1364 · 112</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail size={12} className="text-stone-400 shrink-0" />
                <span>support@discoveruttarakhand.in</span>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-1.5 text-xs text-stone-600">
              <li><Link to="/explore" className="hover:text-[#0f3d2e] transition-colors">Destinations</Link></li>
              <li><Link to="/stays" className="hover:text-[#0f3d2e] transition-colors">Stays &amp; Homestays</Link></li>
              <li><Link to="/rentals" className="hover:text-[#0f3d2e] transition-colors">Bike &amp; Car Rentals</Link></li>
              <li><Link to="/spiritual" className="hover:text-[#0f3d2e] transition-colors">Spiritual Circuits</Link></li>
              <li><Link to="/culture" className="hover:text-[#0f3d2e] transition-colors">Culture &amp; Heritage</Link></li>
            </ul>
          </div>

          {/* Plan & Safety */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Plan &amp; Safety</h4>
            <ul className="space-y-1.5 text-xs text-stone-600">
              <li><Link to="/trip-planner" className="hover:text-[#0f3d2e] transition-colors">Trip Planner</Link></li>
              <li><Link to="/copilot" className="hover:text-[#0f3d2e] transition-colors">AI Travel Chat</Link></li>
              <li><Link to="/map" className="hover:text-[#0f3d2e] transition-colors">Live Map</Link></li>
              <li><Link to="/guides" className="hover:text-[#0f3d2e] transition-colors">Local Guides</Link></li>
              <li>
                <Link to="/rescue-ops" className="inline-flex items-center gap-1 text-rose-700 hover:text-rose-800 font-semibold transition-colors">
                  <AlertTriangle size={11} className="shrink-0" />
                  <span>Rescue Ops &amp; SOS</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Partners & Account */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-1.5 text-xs text-stone-600">
              <li><Link to="/partner/login" className="hover:text-[#0f3d2e] transition-colors">Partner Portal</Link></li>
              <li><Link to="/partner/onboarding" className="hover:text-[#0f3d2e] transition-colors">List Your Property</Link></li>
              <li><Link to="/reviews" className="hover:text-[#0f3d2e] transition-colors">Traveler Reviews</Link></li>
              <li><Link to="/login" className="hover:text-[#0f3d2e] transition-colors">Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-500">
          <span>© {new Date().getFullYear()} Discovery Uttarakhand. All rights reserved.</span>
          <span>Built for Garhwal &amp; Kumaon travelers</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
