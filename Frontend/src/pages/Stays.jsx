import { useTravelArea } from '../context/TravelAreaContext';
import { belongsToArea } from '../utils/travelArea';
import { useSlowLoading } from '../hooks/useSlowLoading';
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, AlertTriangle, Mountain, ArrowRight, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import './marketplace-refined.css';
import Footer from '../components/Footer';
import { useStays } from '../hooks/useStays';
import { useFavorites } from '../context/FavoritesContext';
import { useMapStore } from '../store/mapStore';
import ImageLightbox from '../components/common/ImageLightbox';
import AltitudeGuardModal from '../components/safety/AltitudeGuardModal';
import { EmergencyInformationModal } from '../components/safety/EmergencyInformation';
import InteractiveStayCard from '../components/stays/InteractiveStayCard';

const ITEMS_PER_PAGE = 9;

export default function Stays() {
  const navigate = useNavigate();
  const { area } = useTravelArea();
  const [searchParams] = useSearchParams();
  const locationParam = searchParams.get('location') || searchParams.get('city') || searchParams.get('q');

  const { stays, loading, error, refetch } = useStays();
  const slowLoading = useSlowLoading(loading);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { openAddToTripModal } = useMapStore();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(locationParam || '');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxBudget, setMaxBudget] = useState('All');
  const [minRating, setMinRating] = useState('Any');
  const [regionTab, setRegionTab] = useState('All'); // 'All' | 'Kumaon' | 'Garhwal'
  const [currentPage, setCurrentPage] = useState(1);

  // Safety Modals State
  const [altitudeModalOpen, setAltitudeModalOpen] = useState(false);
  const [womenSosOpen, setWomenSosOpen] = useState(false);

  // Fullscreen Photo Lightbox State
  const [lightboxState, setLightboxState] = useState({ isOpen: false, images: [], index: 0 });

  // Filter real database stays
  const filteredStays = useMemo(() => {
    return stays.filter(stay => {
      const q = searchQuery.toLowerCase().trim();
      const name = (stay.name || '').toLowerCase();
      const locStr = typeof stay.location === 'string'
        ? stay.location
        : (stay.city ? `${stay.city}, ${stay.district || ''}` : (stay.district || ''));
      const loc = locStr.toLowerCase();
      const desc = (stay.shortDescription || stay.description || '').toLowerCase();

      // Search match
      const matchSearch = !q || name.includes(q) || loc.includes(q) || desc.includes(q);

      // City match
      const matchCity = selectedCity === 'All' || 
        (stay.city && stay.city.toLowerCase() === selectedCity.toLowerCase()) ||
        (stay.district && stay.district.toLowerCase() === selectedCity.toLowerCase()) ||
        loc.includes(selectedCity.toLowerCase());

      // Category match
      const stayCat = (stay.category || stay.type || '').toLowerCase();
      const matchCategory = selectedCategory === 'All' || stayCat.includes(selectedCategory.toLowerCase());

      // Region match (Kumaon vs Garhwal)
      let matchRegion = true;
      const kumaonDistricts = ['nainital', 'almora', 'pithoragarh', 'bageshwar', 'champawat', 'us nagar', 'munsiyari', 'binsar', 'kausani', 'mukteshwar', 'haldwani', 'chaukori'];
      const garhwalDistricts = ['dehradun', 'chamoli', 'rudraprayag', 'uttarkashi', 'tehri', 'pauri', 'haridwar', 'rishikesh', 'chopta', 'auli', 'kedarnath', 'badrinath'];
      
      if (regionTab === 'Kumaon') {
        matchRegion = kumaonDistricts.some(d => loc.includes(d) || name.includes(d));
      } else if (regionTab === 'Garhwal') {
        matchRegion = garhwalDistricts.some(d => loc.includes(d) || name.includes(d));
      }

      // Budget match
      let matchBudget = true;
      const price = stay.price?.amount || stay.pricePerNight || (typeof stay.price === 'number' ? stay.price : 0);
      if (maxBudget === 'Under ₹2,000') matchBudget = price > 0 && price <= 2000;
      else if (maxBudget === '₹2,000 - ₹4,000') matchBudget = price >= 2000 && price <= 4000;
      else if (maxBudget === '₹4,000+') matchBudget = price >= 4000;

      // Rating match
      let matchRating = true;
      const rate = Number(stay.rating) || 0;
      if (minRating === '4.5 & above ⭐') matchRating = rate >= 4.5;
      else if (minRating === '4.8 & above ⭐') matchRating = rate >= 4.8;

      const matchArea = searchQuery.trim() || selectedCity !== 'All' ? true : belongsToArea(stay, area);
      return matchArea && matchSearch && matchCity && matchCategory && matchRegion && matchBudget && matchRating;
    });
  }, [stays, searchQuery, selectedCity, selectedCategory, regionTab, maxBudget, minRating, area]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, selectedCity, selectedCategory, regionTab, maxBudget, minRating, area]);

  const totalPages = Math.ceil(filteredStays.length / ITEMS_PER_PAGE) || 1;
  const paginatedStays = filteredStays.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('All');
    setSelectedCategory('All');
    setMaxBudget('All');
    setMinRating('Any');
    setRegionTab('All');
    setCurrentPage(1);
  };

  const totalStaysCount = stays.length;

  return (
    <div className="marketplace-page min-h-screen flex flex-col bg-[#fbf9f8] text-slate-800 antialiased selection:bg-[#0f4c3a] selection:text-white font-sans">
      <Navbar />

      <main className="flex-grow flex flex-col pb-28 md:pb-36">
        
        <section className="marketplace-editorial-hero">
          <div><p className="marketplace-kicker">STAY A LITTLE LONGER &nbsp; / &nbsp; UTTARAKHAND</p>
            <h1>Find a place <em>to pause.</em></h1>
            <p>From hillside homestays to mountain rest houses, explore places to stay across Uttarakhand.</p>
            <div className="marketplace-search"><label htmlFor="stay-hero-search" className="sr-only">Search stays by name or location</label><input id="stay-hero-search" placeholder="Search by name or location" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /><a href="#stays">Explore stays <ArrowRight size={16} /></a></div>
            <p className="marketplace-hero-note">Confirm location, price and availability directly before booking.</p>
          </div><div className="marketplace-hero-image" role="img" aria-label="Illustrated impression of a Kumaoni mountain village"><span>Illustrated impression</span></div>
        </section>
        <section className="marketplace-travel-note"><AlertTriangle size={18} /><p><strong>Before you travel</strong> — Check current road conditions, weather and any permits with local authorities. This page does not provide live road advisories.</p></section>

        {/* ── 3. AdvancedFilters ─────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 w-full" data-purpose="advanced-filters">
          <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-md border border-slate-200/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              
              {/* Filter 1: Name or Location */}
              <div>
                <label htmlFor="stays-filter-search" className="block text-xs font-semibold text-slate-600 mb-1.5">Search Stays</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Search size={14} />
                  </span>
                  <input 
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#0f4c3a] focus:outline-none" 
                    id="stays-filter-search" placeholder="Name or location..." 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Filter 2: Location / City */}
              <div>
                <label htmlFor="stays-city" className="block text-xs font-semibold text-slate-600 mb-1.5">Location / City</label>
                <select id="stays-city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#0f4c3a] focus:outline-none cursor-pointer"
                >
                  <option value="All">Location / City: All</option>
                  <option value="Haldwani">Haldwani</option>
                  <option value="Nainital">Nainital</option>
                  <option value="Pithoragarh">Pithoragarh</option>
                  <option value="Munsiyari">Munsiyari</option>
                  <option value="Chopta">Chopta</option>
                  <option value="Auli">Auli</option>
                  <option value="Binsar">Binsar</option>
                  <option value="Kausani">Kausani</option>
                  <option value="Rishikesh">Rishikesh</option>
                </select>
              </div>

              {/* Filter 3: Stay Type */}
              <div>
                <label htmlFor="stays-type" className="block text-xs font-semibold text-slate-600 mb-1.5">Stay Type</label>
                <select id="stays-type"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#0f4c3a] focus:outline-none cursor-pointer"
                >
                  <option value="All">Stay Type: All</option>
                  {[...new Set(stays.map(stay => stay.category || stay.type).filter(Boolean))].sort().map(category => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>

              {/* Filter 4: Budget / Night */}
              <div>
                <label htmlFor="stays-budget" className="block text-xs font-semibold text-slate-600 mb-1.5">Budget / Night</label>
                <select id="stays-budget"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#0f4c3a] focus:outline-none cursor-pointer"
                >
                  <option value="All">Budget / Night: All Budgets</option>
                  <option value="Under ₹2,000">Under ₹2,000</option>
                  <option value="₹2,000 - ₹4,000">₹2,000 - ₹4,000</option>
                  <option value="₹4,000+">₹4,000+</option>
                </select>
              </div>

              {/* Filter 5: Min Rating */}
              <div>
                <label htmlFor="stays-rating" className="block text-xs font-semibold text-slate-600 mb-1.5">Min Rating</label>
                <select id="stays-rating"
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#0f4c3a] focus:outline-none cursor-pointer"
                >
                  <option value="Any">Min Rating: Any</option>
                  <option value="4.5 & above ⭐">4.5 &amp; above ⭐</option>
                  <option value="4.8 & above ⭐">4.8 &amp; above ⭐</option>
                </select>
              </div>

            </div>

            {/* Filter Actions */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setCurrentPage(1)}
                className="bg-[#0f4c3a] hover:bg-[#0a3528] text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
              >
                Apply Filters
              </button>
              <button 
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer"
              >
                Reset All
              </button>
            </div>
          </div>
        </section>

        {/* ── 4. StayListingsGrid ─────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 w-full scroll-mt-24" id="stays">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Curated Mountain Stays</h2>
              <p className="text-sm text-slate-600 mt-1">Browse listings and confirm current details with the property.</p>
            </div>
            
            {/* Region Tabs */}
            <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
              <button 
                type="button"
                onClick={() => setRegionTab('All')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  regionTab === 'All' 
                    ? 'bg-[#0f4c3a] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-[#0f4c3a]'
                }`}
              >
                All ({totalStaysCount})
              </button>
              <button 
                type="button"
                onClick={() => setRegionTab('Kumaon')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  regionTab === 'Kumaon' 
                    ? 'bg-[#0f4c3a] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-[#0f4c3a]'
                }`}
              >
                Kumaon
              </button>
              <button 
                type="button"
                onClick={() => setRegionTab('Garhwal')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  regionTab === 'Garhwal' 
                    ? 'bg-[#0f4c3a] text-white shadow-xs' 
                    : 'text-slate-600 hover:text-[#0f4c3a]'
                }`}
              >
                Garhwal
              </button>
            </div>
          </div>

          {/* Listings Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <p role="status" className="col-span-full text-sm text-slate-600">{slowLoading ? 'The stays service is taking longer than usual. Please wait…' : 'Loading stays…'}</p>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-md border border-slate-200/80 animate-pulse h-96">
                  <div className="h-60 bg-slate-200 w-full" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 my-8 space-y-4 shadow-sm">
              <Mountain size={40} className="text-slate-300 mx-auto" />
              <h3 className="text-xl font-bold text-slate-900">Failed to load stays from database</h3>
              <p className="text-xs text-slate-500">{error}</p>
              <button
                onClick={refetch}
                className="px-5 py-2.5 rounded-xl bg-[#0f4c3a] text-white text-xs font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} /> Try Again
              </button>
            </div>
          ) : paginatedStays.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 my-8 space-y-4 shadow-sm">
              <Mountain size={40} className="text-slate-300 mx-auto" />
              <h3 className="text-xl font-bold text-slate-900">No matching stays found</h3>{area && <p>Try another search or choose Show all in Trip destination above.</p>}
              <p className="text-xs text-slate-500">Try adjusting your filters or region selection.</p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#0f4c3a] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedStays.map((stay, idx) => {
                const stayId = stay.id || stay._id;
                const isFav = isFavorite ? isFavorite('stay', stayId) : false;

                return (
                  <InteractiveStayCard
                    key={stayId}
                    stay={stay}
                    index={idx}
                    isFav={isFav}
                    onToggleFav={(s) => toggleFavorite && toggleFavorite('stay', s)}
                    onOpenLightbox={(imgs, i) => setLightboxState({ isOpen: true, images: imgs, index: i })}
                    onAddToTrip={(s, price, loc, img) => openAddToTripModal({
                      id: stayId,
                      _id: stayId,
                      name: s.name,
                      title: s.name,
                      itemType: 'stay',
                      type: 'Homestay / Stay',
                      location: loc,
                      price: price,
                      image: img
                    })}
                    onPlan={(s) => navigate(`/trip-planner?destination=${encodeURIComponent(s.district || s.city || s.name)}`)}
                  />
                );
              })}
            </div>
          )}

          {/* Compact pagination keeps all controls visible on small phones. */}
          {!loading && !error && totalPages > 1 && (
            <nav aria-label="Stays pagination" className="stays-pagination flex items-center justify-center gap-3 mt-12">
              <button type="button" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="min-h-11 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40">Previous</button>
              <span aria-live="polite" className="text-xs font-bold text-slate-700 whitespace-nowrap">Page {currentPage} of {totalPages}</span>
              <button type="button" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="min-h-11 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40">Next</button>
            </nav>
          )}
        </section>

        <section className="marketplace-end-note"><div><p className="marketplace-kicker">EXPLORE WITH CARE</p><h2>Make the journey <em>your own.</em></h2><p>Explore Kumaon and Garhwal, and check local access and conditions before your visit.</p><Link to="/explore">Explore destinations <ArrowRight size={16} /></Link></div></section>

      </main>

      {/* Mountain Safety Modals */}
      <AltitudeGuardModal 
        isOpen={altitudeModalOpen} 
        onClose={() => setAltitudeModalOpen(false)} 
        destination="Kedarnath"
      />

      <EmergencyInformationModal 
        isOpen={womenSosOpen} 
        onClose={() => setWomenSosOpen(false)} 
      />

      {/* Fullscreen 4K Lightbox Viewer */}
      {lightboxState.isOpen && (
        <ImageLightbox
          images={lightboxState.images}
          activeIndex={lightboxState.index}
          onClose={() => setLightboxState({ isOpen: false, images: [], index: 0 })}
          onNavigate={(i) => setLightboxState(prev => ({ ...prev, index: i }))}
        />
      )}

      <Footer />
    </div>
  );
}
