import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Mountain,
  RefreshCw,
  Map
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Pagination from '../components/common/Pagination';
import { useStays } from '../hooks/useStays';
import { useFavorites } from '../context/FavoritesContext';
import { useMapStore } from '../store/mapStore';
import ImageLightbox from '../components/common/ImageLightbox';
import InteractiveStayCard from '../components/stays/InteractiveStayCard';

const ITEMS_PER_PAGE = 12;

export default function Stays() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const locationParam = searchParams.get('location') || searchParams.get('city') || searchParams.get('q');

  const { stays, loading, error, refetch } = useStays();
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

  // Fullscreen Photo Lightbox State
  const [lightboxState, setLightboxState] = useState({ isOpen: false, images: [], index: 0 });

  // Dynamic city list & categories derived from live dataset
  const { cityOptions, categoryOptions } = useMemo(() => {
    const citySet = new Set();
    const catSet = new Set();
    stays.forEach((s) => {
      const c = (s.city || s.district || '').trim();
      if (c) citySet.add(c);
      const cat = (s.category || s.type || '').trim();
      if (cat) catSet.add(cat);
    });
    return {
      cityOptions: Array.from(citySet).sort(),
      categoryOptions: Array.from(catSet).sort(),
    };
  }, [stays]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCity, selectedCategory, regionTab, maxBudget, minRating]);

  // Filter & rank stays by relevance + rating
  const filteredStays = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const kumaonDistricts = ['nainital', 'almora', 'pithoragarh', 'bageshwar', 'champawat', 'us nagar', 'munsiyari', 'binsar', 'kausani', 'mukteshwar', 'haldwani', 'chaukori'];
    const garhwalDistricts = ['dehradun', 'chamoli', 'rudraprayag', 'uttarkashi', 'tehri', 'pauri', 'haridwar', 'rishikesh', 'chopta', 'auli', 'kedarnath', 'badrinath'];

    const matched = stays.filter((stay) => {
      const name = (stay.name || '').toLowerCase();
      const locStr = typeof stay.location === 'string'
        ? stay.location
        : (stay.city ? `${stay.city}, ${stay.district || ''}` : (stay.district || ''));
      const loc = locStr.toLowerCase();
      const desc = (stay.shortDescription || stay.description || '').toLowerCase();

      const matchSearch = !q || name.includes(q) || loc.includes(q) || desc.includes(q);
      const matchCity = selectedCity === 'All' ||
        (stay.city && stay.city.toLowerCase() === selectedCity.toLowerCase()) ||
        (stay.district && stay.district.toLowerCase() === selectedCity.toLowerCase()) ||
        loc.includes(selectedCity.toLowerCase());

      const stayCat = (stay.category || stay.type || '').toLowerCase();
      const matchCategory = selectedCategory === 'All' || stayCat.includes(selectedCategory.toLowerCase());

      let matchRegion = true;
      if (regionTab === 'Kumaon') {
        matchRegion = kumaonDistricts.some((d) => loc.includes(d) || name.includes(d));
      } else if (regionTab === 'Garhwal') {
        matchRegion = garhwalDistricts.some((d) => loc.includes(d) || name.includes(d));
      }

      let matchBudget = true;
      const price = stay.price?.amount || stay.pricePerNight || (typeof stay.price === 'number' ? stay.price : 0);
      if (maxBudget === 'Under ₹2,000') matchBudget = price > 0 && price <= 2000;
      else if (maxBudget === '₹2,000 - ₹4,000') matchBudget = price >= 2000 && price <= 4000;
      else if (maxBudget === '₹4,000+') matchBudget = price >= 4000;

      let matchRating = true;
      const rate = stay.rating || 4.8;
      if (minRating === '4.5 & above') matchRating = rate >= 4.5;
      else if (minRating === '4.8 & above') matchRating = rate >= 4.8;

      return matchSearch && matchCity && matchCategory && matchRegion && matchBudget && matchRating;
    });

    // Rank by relevance to query/city, partner verification, and rating
    return [...matched].sort((a, b) => {
      if (q) {
        const aCity = (a.city || a.district || '').toLowerCase();
        const bCity = (b.city || b.district || '').toLowerCase();
        const aExact = aCity === q || (a.name || '').toLowerCase().startsWith(q) ? 1 : 0;
        const bExact = bCity === q || (b.name || '').toLowerCase().startsWith(q) ? 1 : 0;
        if (bExact !== aExact) return bExact - aExact;
      }
      const aVerified = a.isPartnerListing || a.isVerified ? 1 : 0;
      const bVerified = b.isPartnerListing || b.isVerified ? 1 : 0;
      if (bVerified !== aVerified) return bVerified - aVerified;
      return (b.rating || 4.5) - (a.rating || 4.5);
    });
  }, [stays, searchQuery, selectedCity, selectedCategory, regionTab, maxBudget, minRating]);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-slate-800 font-sans">
      <Navbar />

      <main className="flex-grow flex flex-col pb-20">
        {/* ── 1. Compact Header & Search Card ───────────────────────────────── */}
        <section className="bg-gradient-to-b from-stone-100/90 to-[#fdfbf7] pt-8 pb-6 px-4 sm:px-6 lg:px-8 border-b border-stone-200/60">
          <div className="max-w-7xl mx-auto w-full space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 tracking-tight">
                  Stays, Homestays &amp; Mountain Huts
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl">
                  Search where you are going to find top-ranked homestays, alpine camps, and verified partner lodges across Uttarakhand.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
                <Link
                  to="/partner/onboarding"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-stone-200 hover:border-emerald-600 text-xs font-bold text-stone-800 hover:text-[#0f3d2e] shadow-xs transition"
                >
                  <span>+ List Property / Huts</span>
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-stone-200 hover:border-emerald-600 text-xs font-bold text-stone-800 hover:text-[#0f3d2e] shadow-xs transition"
                >
                  <Map size={14} className="text-[#0f3d2e]" />
                  <span>Map View</span>
                </Link>
              </div>
            </div>

            {/* Clean 5-Control Search & Filter Box */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-md border border-stone-200/80">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Where are you going?</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-stone-400">
                      <Search size={14} />
                    </span>
                    <input
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:bg-white focus:ring-1 focus:ring-[#0f3d2e] focus:outline-none"
                      placeholder="City, town or stay name..."
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (e.target.value && selectedCity !== 'All') setSelectedCity('All');
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">City / Hub</label>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Cities</option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Stay Type</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Types</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Budget / Night</label>
                  <select
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Budgets</option>
                    <option value="Under ₹2,000">Under ₹2,000</option>
                    <option value="₹2,000 - ₹4,000">₹2,000 - ₹4,000</option>
                    <option value="₹4,000+">₹4,000+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">Min Rating</label>
                  <select
                    value={minRating}
                    onChange={(e) => setMinRating(e.target.value)}
                    className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer"
                  >
                    <option value="Any">Any Rating</option>
                    <option value="4.5 & above">4.5 &amp; above</option>
                    <option value="4.8 & above">4.8 &amp; above</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Ranked Stay Results Grid ───────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full" id="stays">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-stone-900">
                {searchQuery || selectedCity !== 'All'
                  ? `Top Stays for "${searchQuery || selectedCity}" (${filteredStays.length})`
                  : `Top Ranked Stays (${filteredStays.length})`}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Ranked by location match, verified partner hosts, and traveler rating
              </p>
            </div>

            <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
              {['All', 'Kumaon', 'Garhwal'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRegionTab(tab)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                    regionTab === tab
                      ? 'bg-[#0f3d2e] text-white shadow-xs'
                      : 'text-stone-600 hover:text-[#0f3d2e]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-stone-200/80 animate-pulse h-96">
                  <div className="h-56 bg-stone-200 w-full" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-stone-200 rounded w-3/4" />
                    <div className="h-3 bg-stone-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 my-6 space-y-4 shadow-xs">
              <Mountain size={40} className="text-stone-300 mx-auto" />
              <h3 className="text-xl font-bold text-stone-900">Unable to load stays</h3>
              <p className="text-xs text-stone-500">{error}</p>
              <button
                type="button"
                onClick={refetch}
                className="px-5 py-2.5 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} /> Try Again
              </button>
            </div>
          ) : paginatedStays.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 my-6 space-y-4 shadow-xs">
              <Mountain size={40} className="text-stone-300 mx-auto" />
              <h3 className="text-xl font-bold text-stone-900">No matching stays found</h3>
              <p className="text-xs text-stone-500">Try searching a nearby town or clearing filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#0f3d2e] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

          {!loading && !error && totalPages > 1 && (
            <div className="mt-10">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                scrollTargetId="stays"
              />
            </div>
          )}
        </section>
      </main>

      {lightboxState.isOpen && (
        <ImageLightbox
          images={lightboxState.images}
          activeIndex={lightboxState.index}
          onClose={() => setLightboxState({ isOpen: false, images: [], index: 0 })}
          onNavigate={(i) => setLightboxState((prev) => ({ ...prev, index: i }))}
        />
      )}

      <Footer />
    </div>
  );
}
