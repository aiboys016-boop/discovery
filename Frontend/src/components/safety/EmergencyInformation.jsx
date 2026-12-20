import { useEffect, useRef } from 'react';
import { AlertTriangle, Phone, X } from 'lucide-react';

export function EmergencyInformation() {
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-stone-900 sm:p-6" aria-labelledby="emergency-information-title">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={22} aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="emergency-information-title" className="text-lg font-bold text-stone-900">Emergency assistance</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-700">
            This website cannot currently verify that an emergency alert has reached responders. It does not dispatch rescue services. Do not rely on it in an emergency.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone-700">
            If you are in India and need emergency help, call 112 directly. Tell the operator your location and situation.
          </p>
          <a href="tel:112" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700">
            <Phone size={17} aria-hidden="true" /> Call 112
          </a>
        </div>
      </div>
    </section>
  );
}

export function EmergencyInformationModal({ isOpen, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); previous?.focus?.(); };
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Emergency assistance" className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6" onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close emergency information" className="absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"><X size={20} /></button>
        <div className="pt-10"><EmergencyInformation /></div>
      </div>
    </div>
  );
}
