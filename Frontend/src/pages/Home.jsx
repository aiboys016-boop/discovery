import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import PersonalizedNearYouSection from '../components/home/PersonalizedNearYouSection';
import ExploreSection from '../components/ExploreSection';
import ReviewSection from '../components/ReviewSection';
import Footer from '../components/Footer';

const Home = () => {
  const location = useLocation();

  useEffect(() => {
    // Only auto-scroll when an explicit #explore anchor hash is present
    if (location.hash === '#explore') {
      const scrollTimer = setTimeout(() => {
        const el = document.getElementById('explore');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(scrollTimer);
    }

    // Always open at the top on / and /explore (prevents unexpected auto-scroll down)
    if ((location.pathname === '/' || location.pathname === '/explore') && !location.hash) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7]">
      <Navbar />
      <main className="flex-grow flex flex-col pb-8">
        <HeroSection />
        <PersonalizedNearYouSection />
        <ExploreSection />
        <ReviewSection targetId="general" targetType="site" />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
