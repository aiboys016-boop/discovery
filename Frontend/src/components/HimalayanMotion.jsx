import { useEffect, useRef } from 'react';

// Decorative artwork, not a navigation map. No location or pointer data is stored.
export default function HimalayanMotion() {
  const art = useRef(null);

  useEffect(() => {
    const element = art.current;
    const hero = element?.parentElement;
    if (!hero || !window.matchMedia) return undefined;
    const canMove = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let x = 0, y = 0;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      element.style.setProperty('--pointer-x', '0px');
      element.style.setProperty('--pointer-y', '0px');
    };
    const move = event => {
      if (!canMove.matches) return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      if (!frame) frame = requestAnimationFrame(() => {
        element.style.setProperty('--pointer-x', `${(x * 13).toFixed(1)}px`);
        element.style.setProperty('--pointer-y', `${(y * 10).toFixed(1)}px`);
        frame = 0;
      });
    };
    const onPreference = () => { if (!canMove.matches) reset(); };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', reset);
    canMove.addEventListener?.('change', onPreference);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      canMove.removeEventListener?.('change', onPreference);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="himalayan-motion" ref={art} aria-hidden="true">
    <div className="himalayan-orbit">
      <svg className="himalayan-rings" viewBox="0 0 520 520" fill="none">
        <circle cx="260" cy="260" r="214"/><circle cx="260" cy="260" r="184"/><circle cx="260" cy="260" r="152"/>
        <path d="M260 13v18M260 489v18M13 260h18M489 260h18"/>
      </svg>
      <svg className="himalayan-landscape" viewBox="0 0 520 520" fill="none">
        <path className="himalayan-ridge ridge-one" d="M45 316L119 238l34 30 52-81 46 59 29-31 45 61 38-35 111 93" />
        <path className="himalayan-ridge ridge-two" d="M52 342c72-12 97-61 148-55 52 6 65 46 117 34 57-13 90-69 151-55" />
        <path className="himalayan-ridge ridge-three" d="M54 366c65-9 101-52 150-46 52 7 70 40 121 28 57-14 87-53 139-47" />
        <circle className="himalayan-sun" cx="351" cy="174" r="24"/>
        <circle className="himalayan-point" cx="205" cy="187" r="3"/>
        <circle className="himalayan-point" cx="363" cy="241" r="3"/>
      </svg>
      <div className="himalayan-center"><span>FIELD NOTES / 01</span><strong>पहाड़ की ओर</strong><small>THE HIMALAYAN JOURNAL</small></div>
      <span className="himalayan-north">N</span>
    </div>
    <div className="himalayan-caption"><span>GARHWAL</span><i /> <span>KUMAON</span><small>ILLUSTRATED LANDSCAPE</small></div>
  </div>;
}
