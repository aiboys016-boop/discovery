import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useMapStore } from '../../store/mapStore';
import { savePlan } from '../../utils/savedPlans';

export default function AddToTripModal() {
  const { addToTripModalItem: item, closeAddToTripModal } = useMapStore();
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const dialogRef = useRef(null);
  useEffect(() => {
    if (!item) return undefined;
    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector('button')?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') { event.preventDefault(); setDate(''); setMessage(''); closeAddToTripModal(); }
      if (event.key !== 'Tab') return;
      const focusable = [...(dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]') || [])];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); previousFocus?.focus?.(); };
  }, [item, closeAddToTripModal]);
  if (!item) return null;
  const type = String(item.type || item.itemType || '').toLowerCase();
  const category = type.includes('spiritual') ? 'spiritual' : type.includes('rental') ? 'rentals' : type.includes('stay') ? 'stays' : type.includes('destination') ? 'destinations' : 'activities';
  const id = item.slug || item._id || item.id;
  const path = id ? `/${category}/${encodeURIComponent(id)}` : '/explore';
  function submit(event) {
    event.preventDefault();
    try { savePlan(window.localStorage, { name: item.name || 'Saved place', date, path }); setMessage('Saved on this device.'); }
    catch { setMessage('Unable to save. Check your date and browser storage.'); }
  }
  function close() { setDate(''); setMessage(''); closeAddToTripModal(); }
  return <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Add to my trip"><div ref={dialogRef} className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white p-6 shadow-xl"><div className="flex justify-between items-center gap-4"><h2 className="text-xl font-bold text-[#174837]">Add to my trip</h2><button type="button" onClick={close} aria-label="Close" className="min-h-11 min-w-11 flex items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"><X size={22} /></button></div><p className="text-sm mt-3 text-stone-600">{item.name} · This is a personal plan, not a reservation.</p><form onSubmit={submit} className="mt-5 flex flex-col gap-3"><label className="text-sm font-semibold">Visit date<input className="block w-full border border-stone-300 rounded-lg p-3 mt-1" type="date" value={date} onChange={e => setDate(e.target.value)} required /></label><button type="submit" className="bg-[#174837] text-white rounded-lg p-3 font-semibold">Save to my trip</button></form>{message && <p role="status" className="mt-3 text-sm text-stone-700">{message} <Link to="/trip-planner" onClick={close} className="underline">View my trip</Link></p>}</div></div>;
}
