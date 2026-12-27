import { ArrowRight, ClipboardCheck, Layers, Store } from 'lucide-react';

export default function PartnerOverview({ partnerProfile, listings, listingsAvailable, onNavigateTab }) {
  const isRental = partnerProfile?.partnerType === 'VehicleRental';
  return <div className="max-w-5xl mx-auto space-y-5">
    <section className="rounded-3xl bg-[#143d2e] text-white p-6 sm:p-9 overflow-hidden relative">
      <div aria-hidden="true" className="absolute right-0 bottom-0 opacity-10 text-[150px] leading-none font-serif select-none">〰</div>
      <p className="text-emerald-200 uppercase tracking-[.18em] text-[10px] font-bold">Your partner space</p>
      <h2 className="mt-3 text-2xl sm:text-4xl font-semibold tracking-tight">Welcome, {partnerProfile?.contactPerson || 'partner'}.</h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-100/80">Your business, listings and review updates, all in one place.</p>
      <button onClick={() => onNavigateTab('add-listing')} className="mt-6 min-h-11 inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-white text-[#143d2e] text-sm font-bold hover:bg-emerald-50">Add a listing <ArrowRight size={16} /></button>
    </section>
    <div className="grid sm:grid-cols-2 gap-4">
      <button onClick={() => onNavigateTab('listings')} className="text-left rounded-2xl border border-stone-200 bg-white p-5 hover:border-emerald-700 transition-colors">
        <span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-800"><Layers size={20} /></span>
        <span className="block mt-4 font-bold text-stone-900">My listings {listingsAvailable && <span className="text-stone-400 font-normal">· {listings.length}</span>}</span>
        <span className="block mt-1 text-sm text-stone-500">{listingsAvailable ? 'Manage listings and check their review status.' : 'Listings could not be loaded. Open to retry.'}</span>
      </button>
      <button onClick={() => onNavigateTab('profile')} className="text-left rounded-2xl border border-stone-200 bg-white p-5 hover:border-emerald-700 transition-colors">
        <span className="inline-flex rounded-xl bg-amber-50 p-2.5 text-amber-800"><Store size={20} /></span>
        <span className="block mt-4 font-bold text-stone-900">Business details</span>
        <span className="block mt-1 text-sm text-stone-500">Review your business and contact information.</span>
      </button>
    </div>
    <div className="flex items-start gap-3 rounded-2xl bg-[#f1f4ea] p-5 text-[#34513d]">
      <ClipboardCheck size={20} className="shrink-0 mt-0.5" />
      <div><strong className="text-sm">Before a listing goes public</strong><p className="mt-1 text-sm leading-relaxed">Add accurate details, then submit for review. Business approval and listing review are separate.{isRental && ' Online rental booking is not available yet.'}</p></div>
    </div>
  </div>;
}
