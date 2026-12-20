import { useSlowLoading } from '../hooks/useSlowLoading';
import React, { useState, useMemo } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CultureCard from '../components/CultureCard';
import CategoryHero from '../components/CategoryHero';
import Pagination from '../components/common/Pagination';
import { useCulturePlaces } from '../hooks/useCulture';

const ITEMS_PER_PAGE = 12;

const Culture = () => {
  const { places, loading, error, refetch } = useCulturePlaces();
  const slowLoading = useSlowLoading(loading);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(places.length / ITEMS_PER_PAGE);

  const paginatedPlaces = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return places.slice(start, start + ITEMS_PER_PAGE);
  }, [places, currentPage]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7]">
      <Navbar />
      
      <main className="flex-grow flex flex-col pb-20">
        <CategoryHero 
          title="Uttarakhand Culture"
          subtitle="Discover the traditions, heritage, art and living culture of the Himalayas."
          bgImage="https://images.unsplash.com/photo-1596404987012-4217117df854?q=80&w=2000&auto=format&fit=crop"
        />
        
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <div id="culture-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 scroll-mt-24">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-text text-lg font-bold">{slowLoading ? 'The culture service is taking longer than usual. Please wait…' : 'Loading culture places…'}</p>
              </div>
            ) : error ? (
              <div className="col-span-full text-center py-12">
                <p role="alert" className="text-red-500 text-lg font-bold">{error}</p><button type="button" onClick={refetch} className="text-forest-green font-bold underline mt-3">Try again</button>
              </div>
            ) : paginatedPlaces.length > 0 ? (
              paginatedPlaces.map(item => (
                <CultureCard key={item._id || item.slug} item={item} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-text text-lg">No culture places found.</p>
              </div>
            )}
          </div>

          {!loading && !error && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              scrollTargetId="culture-grid"
            />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Culture;
