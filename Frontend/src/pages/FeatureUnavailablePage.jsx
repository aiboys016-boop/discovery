import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const messages = {
  legacyTrip: {
    title: 'This trip workspace is unavailable',
    text: 'This older workspace included unverified itinerary and booking information. It is unavailable while the feature is reviewed. This notice does not delete stored trip data.',
    link: '/trip-planner', label: 'Open the simple trip planner',
  },
  showcase: {
    title: 'These features are not available',
    text: 'The previous showcase included demonstrations of safety, payment and inventory tools that are not verified as live services. Please do not rely on them.',
    link: '/explore', label: 'Explore destinations',
  },
  audit: {
    title: 'System health is not available here',
    text: 'The previous dashboard displayed simulated figures, not live monitoring. It is unavailable while a reliable status service is established.',
    link: '/', label: 'Return home',
  },
};
export default function FeatureUnavailablePage({ feature }) {
  const message = messages[feature] || messages.showcase;
  return <div className="home-page"><Navbar/><main className="mx-auto max-w-3xl px-5 py-16 min-h-[60vh]"><p className="text-xs font-bold tracking-widest text-emerald-800">DISCOVERY UTTARAKHAND</p><h1 className="mt-4 text-3xl sm:text-4xl font-bold text-stone-900">{message.title}</h1><p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-700">{message.text}</p><Link to={message.link} className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-emerald-950 px-5 py-3 font-semibold text-white">{message.label}</Link></main><Footer/></div>;
}
