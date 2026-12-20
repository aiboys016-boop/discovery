import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { EmergencyInformation } from '../components/safety/EmergencyInformation';

export default function EmergencyUnavailablePage() {
  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <p className="text-sm font-semibold text-emerald-800">Safety information</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">Tracking and rescue tools are unavailable</h1>
        <p className="mt-4 mb-8 text-base leading-relaxed text-stone-600">The previous screens included simulated information. They are unavailable while these features are reviewed; do not rely on them for emergency assistance.</p>
        <EmergencyInformation />
        <Link to="/" className="mt-6 inline-flex min-h-11 items-center font-semibold text-emerald-800 underline underline-offset-4">Return to home</Link>
      </main>
    </div>
  );
}
