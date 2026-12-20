import { Compass, MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
export default function CopilotPage() {
  return <div className="home-page"><Navbar /><main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-5 py-16 text-center"><div className="mb-5 rounded-2xl bg-emerald-50 p-4 text-emerald-800"><Compass size={28} /></div><p className="text-xs font-bold tracking-[.18em] text-emerald-700">YOUR TRAVEL COMPANION</p><h1 className="mt-3 text-4xl font-bold text-stone-900">A little help for the journey.</h1><p className="mt-4 max-w-lg text-base leading-relaxed text-stone-600">Ask about destinations, itineraries, and ideas for your trip to Uttarakhand.</p><button type="button" onClick={() => window.dispatchEvent(new Event('open-travel-chat'))} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white"><MessageCircle size={18} /> Open text chat</button><p className="mt-4 text-sm text-stone-500">AI can make mistakes. Verify important travel details.</p></main><Footer /></div>;
}
