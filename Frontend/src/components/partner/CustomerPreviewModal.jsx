import { useEffect, useRef } from 'react';
import { ImageIcon, MapPin, X } from 'lucide-react';

export default function CustomerPreviewModal({ isOpen, onClose, service, partnerProfile }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const key = event => { if (event.key === 'Escape') onClose(); if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus(); } };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); previous?.focus?.(); };
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  const title = service?.title || service?.name || partnerProfile?.businessName || 'Business';
  const photo = service?.photos?.[0] || service?.images?.[0] || partnerProfile?.photos?.[0];
  const image = typeof photo === 'string' ? photo : photo?.url;
  const price = Number(service?.pricing?.amount ?? service?.price);
  const unit = service?.pricing?.unit;
  const location = [service?.city || partnerProfile?.city, service?.district || partnerProfile?.district].filter(Boolean).join(', ');
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="partner-preview-title" className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-white shadow-xl">
      <div className="bg-[#143d2e] text-white p-4 flex justify-between items-center gap-4"><strong className="text-sm">Listing preview</strong><button ref={closeRef} onClick={onClose} aria-label="Close preview" className="min-w-11 min-h-11 flex items-center justify-center rounded-lg hover:bg-white/10"><X size={19} /></button></div>
      <div className="p-5 sm:p-7 space-y-4">
        <p className="text-xs text-stone-600">Illustrative preview only. It does not confirm publication, verification or booking availability.</p>
        {image ? <img src={image} alt="" className="w-full h-48 object-cover rounded-xl bg-stone-100" /> : <div className="h-40 rounded-xl bg-stone-100 flex flex-col items-center justify-center text-stone-500 gap-2"><ImageIcon size={25}/><span className="text-xs">No photo provided</span></div>}
        <h2 id="partner-preview-title" className="text-2xl font-bold text-stone-900">{title}</h2>
        {partnerProfile?.businessName && service && <p className="text-sm text-stone-600">By {partnerProfile.businessName}</p>}
        {location && <p className="flex items-center gap-1 text-sm text-stone-600"><MapPin size={15}/>{location}</p>}
        {(service?.description || partnerProfile?.description) && <p className="text-sm leading-relaxed text-stone-600">{service?.description || partnerProfile?.description}</p>}
        {service && <p className="text-sm font-semibold text-stone-800">{Number.isFinite(price) && price > 0 ? `₹${price.toLocaleString('en-IN')}${unit ? ` / ${unit}` : ''}` : 'Price on request'}</p>}
      </div>
    </section>
  </div>;
}
