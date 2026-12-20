import { Link } from 'react-router-dom';
import { MessageSquareText } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// The former review page simulated verification, published reviews and blockchain transactions.
// Do not present those simulations as real reviews while a verified backend is unavailable.
export default function ReviewUnavailablePage() {
  return <div className="home-page"><Navbar /><main className="min-h-[60vh] max-w-3xl mx-auto px-6 py-20"><MessageSquareText size={32} className="text-[#416c4e]" /><p className="text-xs font-bold tracking-widest text-stone-500 mt-6">TRAVELLER REVIEWS</p><h1 className="font-serif text-4xl text-[#174837] mt-3">Reviews are not available yet.</h1><p className="text-stone-600 mt-5 leading-relaxed">We’re working on a reliable way to collect and display traveller feedback. Review submission and verification are currently unavailable; no review or blockchain transaction has been created.</p><Link to="/explore" className="inline-block mt-8 text-[#174837] font-semibold underline">Explore destinations</Link></main><Footer /></div>;
}
