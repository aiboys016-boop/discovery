import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthPrompt() {
  const { authModalOpen, setAuthModalOpen, authMode } = useAuth();
  const location = useLocation();
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  useEffect(() => {
    if (!authModalOpen) return undefined;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') { event.preventDefault(); setAuthModalOpen(false); }
      if (event.key !== 'Tab') return;
      const controls = [...(dialogRef.current?.querySelectorAll('a[href],button:not([disabled])') || [])];
      if (!controls.length) return;
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); if (previous?.isConnected) previous.focus?.(); };
  }, [authModalOpen, setAuthModalOpen]);
  if (!authModalOpen) return null;
  return <div className="fixed inset-0 z-[110] grid place-items-center bg-black/60 p-4" onClick={() => setAuthModalOpen(false)}>
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="sign-in-prompt-title" className="w-full max-w-md rounded-2xl bg-white p-6 text-stone-900 shadow-xl" onClick={event => event.stopPropagation()}>
      <div className="flex items-start justify-between gap-3"><h2 id="sign-in-prompt-title" className="text-xl font-bold text-emerald-950">Sign in to continue</h2><button ref={closeRef} type="button" aria-label="Close sign-in prompt" onClick={() => setAuthModalOpen(false)} className="rounded-lg p-2"><X size={20}/></button></div>
      <p className="mt-3 text-sm leading-relaxed text-stone-600">Sign in to save favourites. Then return to this page and select the heart again.</p>
      <Link to={authMode === 'partner' ? '/partner/login' : '/login'} state={{ from: location }} onClick={() => setAuthModalOpen(false)} className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-emerald-950 px-5 py-3 text-sm font-semibold text-white">Sign in</Link>
    </section>
  </div>;
}
