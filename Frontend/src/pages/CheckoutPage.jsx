import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CheckoutPage() {
  return <div className="home-page"><Navbar /><main className="min-h-[65vh] max-w-3xl mx-auto px-6 py-20"><ShieldAlert size={32} className="text-[#416c4e]" /><p className="text-xs font-bold tracking-widest text-stone-500 mt-6">BOOKING UPDATE</p><h1 className="font-serif text-4xl text-[#174837] mt-3">Online booking is temporarily unavailable.</h1><p className="text-stone-600 mt-5 leading-relaxed">We are improving booking, availability and payment verification. No reservation or payment has been made. Please contact the listing provider directly to confirm current prices and availability.</p><Link to="/rentals" className="inline-flex items-center gap-2 mt-8 text-[#174837] font-semibold"><ArrowLeft size={16} /> Back to rentals</Link></main><Footer /></div>;
}
